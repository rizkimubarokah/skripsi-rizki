<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Bill;
use App\Models\Tenant;
use Carbon\Carbon;
use Illuminate\Http\Request;

class BillController extends Controller
{
    public function index(Request $request)
    {
        $query = Bill::with(['tenant', 'room.property', 'payment']);

        $user = $request->user();
        if ($user && ! $user->isAdmin()) {
            $tenant = $user->tenant;
            if ($tenant) {
                $query->where('tenant_id', $tenant->id);
            } else {
                return response()->json([]);
            }
        }

        if ($request->has('tenant_id')) {
            $query->where('tenant_id', $request->tenant_id);
        }
        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        return response()->json($query->latest('bill_date')->get());
    }

    public function store(Request $request)
    {
        $request->validate([
            'tenant_id'   => 'required|exists:tenants,id',
            'room_id'     => 'required|exists:rooms,id',
            'bill_date'   => 'required|date',
            'due_date'    => 'required|date|after_or_equal:bill_date',
            'amount'      => 'required|numeric|min:0',
            'description' => 'nullable|string',
        ]);

        $bill = Bill::create($request->only([
            'tenant_id', 'room_id', 'bill_date',
            'due_date', 'amount', 'description',
        ]));

        return response()->json($bill->load(['tenant', 'room']), 201);
    }

    /**
     * Generate monthly bills for all active tenants who don't yet have a bill this month.
     */
    public function generateMonthly(Request $request)
    {
        $month    = $request->get('month', now()->month);
        $year     = $request->get('year', now()->year);
        $billDate = Carbon::create($year, $month, 1);
        $dueDate  = $billDate->copy()->endOfMonth();

        $months = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
        $monthName = $months[$billDate->month - 1];

        $tenants = Tenant::where('status', 'aktif')->with('room')->get();
        $created = [];

        foreach ($tenants as $tenant) {
            if (! $tenant->room_id) continue;

            $exists = Bill::where('tenant_id', $tenant->id)
                ->whereMonth('bill_date', $month)
                ->whereYear('bill_date', $year)
                ->exists();

            if (! $exists) {
                $bill = Bill::create([
                    'tenant_id'   => $tenant->id,
                    'room_id'     => $tenant->room_id,
                    'bill_date'   => $billDate->toDateString(),
                    'due_date'    => $dueDate->toDateString(),
                    'amount'      => $tenant->room->monthly_rent,
                    'description' => "Tagihan sewa {$monthName} {$year}",
                ]);
                $created[] = $bill;
            }
        }

        return response()->json([
            'message' => count($created) . ' tagihan berhasil dibuat.',
            'bills'   => $created,
        ]);
    }

    public function show(Bill $bill)
    {
        $user = request()->user();

        if ($user && ! $user->isAdmin()) {
            $tenant = $user->tenant;
            if (! $tenant || $bill->tenant_id !== $tenant->id) {
                return response()->json([
                    'message' => 'Akses ditolak.',
                ], 403);
            }
        }

        return response()->json($bill->load(['tenant', 'room.property', 'payment']));
    }

    public function update(Request $request, Bill $bill)
    {
        $request->validate([
            'status'    => 'sometimes|in:belum bayar,lunas,terlambat',
            'paid_at'   => 'nullable|date',
            'due_date'  => 'nullable|date',
            'amount'    => 'nullable|numeric|min:0',
        ]);

        $bill->update($request->only(['status', 'paid_at', 'due_date', 'amount', 'description']));

        return response()->json($bill->load(['tenant', 'room']));
    }

    public function destroy(Bill $bill)
    {
        $bill->delete();
        return response()->json(['message' => 'Tagihan berhasil dihapus.']);
    }

    /**
     * Mark overdue bills automatically.
     */
    public function markOverdue()
    {
        $count = Bill::where('status', 'belum bayar')
            ->where('due_date', '<', now()->toDateString())
            ->update(['status' => 'terlambat']);

        return response()->json(['message' => "$count tagihan ditandai terlambat."]);
    }
}
