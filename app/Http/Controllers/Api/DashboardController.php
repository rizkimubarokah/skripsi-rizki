<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Bill;
use App\Models\Payment;
use App\Models\Property;
use App\Models\Room;
use App\Models\Tenant;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();

        if ($user->isAdmin()) {
            return $this->adminStats();
        }

        return $this->tenantStats($user);
    }

    private function adminStats()
    {
        $totalProperties = Property::count();
        $totalRooms      = Room::count();
        $availableRooms  = Room::where('status', 'tersedia')->count();
        $occupiedRooms   = Room::where('status', 'ditempati')->count();
        $activeTenants   = Tenant::where('status', 'aktif')->count();

        $totalIncome     = Bill::where('status', 'lunas')->sum('amount');
        $pendingBills    = Bill::where('status', 'belum bayar')->count();
        $overdueBills    = Bill::where('status', 'terlambat')->count();
        $pendingPayments = Payment::whereNull('verified_at')->count();

        // Monthly income for last 6 months
        $shortMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
        $monthlyIncome = [];
        for ($i = 5; $i >= 0; $i--) {
            $date     = now()->subMonths($i);
            $income   = Bill::where('status', 'lunas')
                ->whereMonth('paid_at', $date->month)
                ->whereYear('paid_at', $date->year)
                ->sum('amount');
            $monthlyIncome[] = [
                'month'  => $shortMonths[$date->month - 1] . ' ' . $date->format('y'),
                'income' => (float) $income,
            ];
        }

        $recentOverdueBills = Bill::where('status', 'terlambat')
            ->with('tenant')
            ->latest()
            ->take(3)
            ->get();

        return response()->json([
            'total_properties'  => $totalProperties,
            'total_rooms'       => $totalRooms,
            'available_rooms'   => $availableRooms,
            'occupied_rooms'    => $occupiedRooms,
            'active_tenants'    => $activeTenants,
            'total_income'      => (float) $totalIncome,
            'pending_bills'     => $pendingBills,
            'overdue_bills'     => $overdueBills,
            'pending_payments'  => $pendingPayments,
            'monthly_income'    => $monthlyIncome,
            'recent_overdue_bills' => $recentOverdueBills,
        ]);
    }

    private function tenantStats($user)
    {
        $tenant = $user->tenant;

        if (! $tenant) {
            return response()->json(['message' => 'Data penyewa tidak ditemukan.'], 404);
        }

        $bills         = Bill::where('tenant_id', $tenant->id)->with('payment')->latest()->take(5)->get();
        $unpaidBills   = Bill::where('tenant_id', $tenant->id)->where('status', 'belum bayar')->count();
        $overdueBills  = Bill::where('tenant_id', $tenant->id)->where('status', 'terlambat')->count();
        $totalPaid     = Bill::where('tenant_id', $tenant->id)->where('status', 'lunas')->sum('amount');

        return response()->json([
            'tenant'        => $tenant->load('room.property'),
            'recent_bills'  => $bills,
            'unpaid_bills'  => $unpaidBills,
            'overdue_bills' => $overdueBills,
            'total_paid'    => (float) $totalPaid,
        ]);
    }
}
