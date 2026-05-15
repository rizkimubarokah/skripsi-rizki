<?php

namespace App\Services;

use App\Models\Payment;
use Midtrans\Config;
use Midtrans\Snap;

class MidtransService
{
    public function __construct()
    {
        Config::$serverKey    = (string) config('services.midtrans.server_key');
        Config::$clientKey    = (string) config('services.midtrans.client_key');
        Config::$isProduction = (bool) config('services.midtrans.is_production');
        Config::$isSanitized  = (bool) config('services.midtrans.is_sanitized');
        Config::$is3ds        = (bool) config('services.midtrans.is_3ds');
    }

    public function createTransaction(Payment $payment): object
    {
        $bill   = $payment->bill;
        $tenant = $bill->tenant;

        $orderId = 'PAY-' . $payment->id . '-' . time();

        $params = [
            'transaction_details' => [
                'order_id'     => $orderId,
                'gross_amount' => (int) $payment->amount,
            ],
            'customer_details' => [
                'first_name' => $tenant->name ?? 'Tenant',
                'email'      => $tenant->email ?? '',
                'phone'      => $tenant->phone ?? '',
            ],
            'item_details' => [
                [
                    'id'       => 'BILL-' . $bill->id,
                    'price'    => (int) $payment->amount,
                    'quantity' => 1,
                    'name'     => substr($bill->description ?? 'Tagihan Sewa', 0, 50),
                ],
            ],
            'bank_transfer' => [
                'bank' => 'bca',
            ],
            'expiry' => [
                'unit'     => 'hours',
                'duration' => 24,
            ],
            'callbacks' => [
                'finish' => config('app.url') . '/payments',
            ],
        ];

        // Optional: restrict payment methods shown by Snap. Set this in .env:
        // MIDTRANS_ENABLED_PAYMENTS=credit_card,bank_transfer,qris
        //
        // If you include e-wallet methods like gopay/shopeepay here, make sure they are
        // enabled on your Midtrans account. Otherwise Midtrans can return HTTP 400.
        $enabled = $this->enabledPayments();
        if (! empty($enabled)) {
            $params['enabled_payments'] = $enabled;
        }

        $snapToken = Snap::getSnapToken($params);

        $payment->update([
            'notes' => ($payment->notes ? $payment->notes . ' | ' : '') . 'ORDER:' . $orderId,
        ]);

        return (object) [
            'token'    => $snapToken,
            'order_id' => $orderId,
        ];
    }

    private function enabledPayments(): array
    {
        $raw = (string) config('services.midtrans.enabled_payments', '');
        $raw = trim($raw);
        if ($raw === '') {
            return [];
        }

        $parts = array_filter(array_map('trim', explode(',', $raw)));
        return array_values(array_unique($parts));
    }
}

