<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Bill;
use App\Models\Payment;
use App\Services\MidtransService;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Http\Request;

class PaymentController extends Controller
{
    public function index(Request $request)
    {
        $query = Payment::with(['bill.tenant', 'bill.room']);

        $user = $request->user();
        if ($user && ! $user->isAdmin()) {
            $tenant = $user->tenant;
            if ($tenant) {
                $query->whereHas('bill', fn ($q) => $q->where('tenant_id', $tenant->id));
            } else {
                return response()->json([]);
            }
        }

        if ($request->has('verified')) {
            if ($request->verified === 'true') {
                $query->whereNotNull('verified_at');
            } else {
                $query->whereNull('verified_at');
            }
        }

        return response()->json($query->latest()->get());
    }

    public function store(Request $request)
    {
        $request->validate([
            'bill_id'        => 'required|exists:bills,id',
            'amount'         => 'required|numeric|min:0',
            'payment_method' => 'nullable|in:midtrans,transfer,tunai,qris',
            'payment_proof'  => 'nullable|string',
            'notes'          => 'nullable|string',
        ]);

        $user = $request->user();
        $bill = Bill::with('payment')->findOrFail($request->bill_id);

        if ($bill->status === 'lunas') {
            return response()->json([
                'message' => 'Tagihan ini sudah lunas.',
            ], 422);
        }

        if (! $user->isAdmin()) {
            $tenant = $user->tenant;

            if (! $tenant || $bill->tenant_id !== $tenant->id) {
                return response()->json([
                    'message' => 'Akses ditolak. Tagihan ini bukan milik Anda.',
                ], 403);
            }
        }

        $payment = DB::transaction(function () use ($request, $user, $bill) {
            $payment = Payment::updateOrCreate(
                ['bill_id' => $bill->id, 'verified_at' => null],
                [
                    'amount'         => $request->amount,
                    'payment_method' => $request->payment_method ?: 'transfer',
                    'payment_proof'  => $request->payment_proof,
                    'notes'          => $request->notes,
                ]
            );

            if ($user->isAdmin() && in_array($payment->payment_method, ['tunai', 'transfer', 'qris'], true)) {
                $this->markPaymentPaid($payment);
            }

            return $payment;
        });

        return response()->json($payment->load(['bill.tenant', 'bill.room']), 201);
    }

    public function show(Payment $payment)
    {
        $user = request()->user();

        if ($user && ! $user->isAdmin()) {
            $tenant = $user->tenant;
            if (! $tenant || $payment->bill->tenant_id !== $tenant->id) {
                return response()->json([
                    'message' => 'Akses ditolak.',
                ], 403);
            }
        }

        return response()->json($payment->load(['bill.tenant', 'bill.room.property']));
    }

    public function verify(Payment $payment)
    {
        $this->markPaymentPaid($payment);

        return response()->json([
            'message' => 'Pembayaran berhasil diverifikasi.',
            'payment' => $payment->load('bill'),
        ]);
    }

    public function snapToken(Payment $payment)
    {
        $user = request()->user();

        if (! $user->isAdmin()) {
            $tenant = $user->tenant;
            if (! $tenant || $payment->bill->tenant_id !== $tenant->id) {
                return response()->json(['message' => 'Akses ditolak.'], 403);
            }
        }

        if ($payment->verified_at) {
            return response()->json(['message' => 'Pembayaran ini sudah diverifikasi.'], 400);
        }

        if (! $this->midtransConfigured()) {
            return response()->json([
                'message' => 'Midtrans belum dikonfigurasi. Gunakan metode transfer, tunai, atau QRIS untuk mencatat pembayaran.',
            ], 422);
        }

        $midtrans = new MidtransService();
        try {
            $result = $midtrans->createTransaction($payment);
        } catch (\Throwable $e) {
            Log::error('Midtrans Snap error: ' . $e->getMessage());
            return response()->json([
                'message' => 'Gagal membuat transaksi Midtrans: ' . $e->getMessage(),
            ], 422);
        }

        return response()->json([
            'snap_token' => $result->token,
            'order_id'   => $result->order_id,
        ]);
    }

    /**
     * Handle Midtrans payment notification callback.
     * Supports: Bank Transfer (VA), QRIS, GoPay, ShopeePay, etc.
     */
    public function notification(Request $request)
    {
        $payload = json_decode($request->getContent(), true);

        if (! $payload) {
            return response()->json(['message' => 'Invalid payload.'], 400);
        }

        $orderId       = $payload['order_id'] ?? null;
        $txnStatus     = $payload['transaction_status'] ?? null;
        $fraud         = $payload['fraud_status'] ?? 'accept';
        $paymentType   = $payload['payment_type'] ?? null;
        $signatureKey  = $payload['signature_key'] ?? null;

        Log::info('Midtrans notification received', [
            'order_id'           => $orderId,
            'transaction_status' => $txnStatus,
            'payment_type'       => $paymentType,
            'fraud_status'       => $fraud,
        ]);

        if (! $orderId) {
            return response()->json(['message' => 'Missing order_id.'], 400);
        }

        // ── Verify signature from Midtrans ────────────────────────
        $serverKey = config('services.midtrans.server_key');
        $statusCode   = $payload['status_code'] ?? '';
        $grossAmount  = $payload['gross_amount'] ?? '';
        $expectedSign = hash('sha512', $orderId . $statusCode . $grossAmount . $serverKey);

        if ($signatureKey && $signatureKey !== $expectedSign) {
            Log::warning('Midtrans notification signature mismatch', ['order_id' => $orderId]);
            return response()->json(['message' => 'Invalid signature.'], 403);
        }

        // Extract payment ID from order_id format: PAY-{id}-{timestamp}
        $parts = explode('-', $orderId);
        $paymentId = $parts[1] ?? null;

        if (! $paymentId) {
            return response()->json(['message' => 'Invalid order_id format.'], 400);
        }

        $payment = Payment::find($paymentId);

        if (! $payment) {
            return response()->json(['message' => 'Payment not found.'], 404);
        }

        // ── Map Midtrans payment_type to readable method ──────────
        $methodLabel = $this->mapPaymentType($paymentType, $payload);

        // ── Handle transaction status ─────────────────────────────
        if (in_array($txnStatus, ['capture', 'settlement']) && $fraud === 'accept') {
            // Payment successful
            $payment->update([
                'payment_method' => $methodLabel,
                'notes' => ($payment->notes ? $payment->notes . ' | ' : '') .
                           'MIDTRANS:' . $txnStatus . ':' . $paymentType,
            ]);
            $this->markPaymentPaid($payment);

            Log::info('Midtrans payment SUCCESS', ['payment_id' => $payment->id, 'method' => $methodLabel]);

        } elseif ($txnStatus === 'pending') {
            // Payment pending — update method label but don't verify yet
            $payment->update([
                'payment_method' => $methodLabel,
                'notes' => ($payment->notes ? $payment->notes . ' | ' : '') .
                           'MIDTRANS:pending:' . $paymentType,
            ]);

            Log::info('Midtrans payment PENDING', ['payment_id' => $payment->id, 'method' => $methodLabel]);

        } elseif (in_array($txnStatus, ['cancel', 'deny', 'expire'])) {
            // Payment failed — delete the unverified payment
            if (! $payment->verified_at) {
                $payment->delete();
            }
            Log::info('Midtrans payment CANCELLED/EXPIRED', ['payment_id' => $paymentId, 'status' => $txnStatus]);
        }

        return response()->json(['message' => 'OK']);
    }

    public function destroy(Payment $payment)
    {
        $payment->delete();
        return response()->json(['message' => 'Data pembayaran berhasil dihapus.']);
    }

    private function markPaymentPaid(Payment $payment): void
    {
        DB::transaction(function () use ($payment) {
            $payment->update(['verified_at' => $payment->verified_at ?: now()]);

            $payment->bill->update([
                'status'  => 'lunas',
                'paid_at' => $payment->verified_at ?: now(),
            ]);
        });
    }

    private function midtransConfigured(): bool
    {
        $serverKey = (string) config('services.midtrans.server_key');
        $clientKey = (string) config('services.midtrans.client_key');

        return $serverKey !== ''
            && $clientKey !== ''
            && ! str_ends_with($serverKey, '_')
            && ! str_ends_with($clientKey, '_');
    }

    /**
     * Map Midtrans payment_type to a human-readable method name.
     */
    private function mapPaymentType(?string $paymentType, array $payload): string
    {
        return match ($paymentType) {
            'bank_transfer' => 'Bank Transfer (' . strtoupper($payload['va_numbers'][0]['bank'] ?? $payload['bank'] ?? 'VA') . ')',
            'echannel'      => 'Bank Transfer (Mandiri)',
            'gopay'         => 'GoPay',
            'shopeepay'     => 'ShopeePay',
            'qris'          => 'QRIS',
            'cstore'        => 'Convenience Store',
            default         => $paymentType ?? 'midtrans',
        };
    }
}
