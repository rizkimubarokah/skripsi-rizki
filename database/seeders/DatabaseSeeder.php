<?php

namespace Database\Seeders;

use App\Models\Bill;
use App\Models\Payment;
use App\Models\Property;
use App\Models\Room;
use App\Models\Tenant;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Admin user
        $admin = User::create([
            'name'     => 'Administrator',
            'email'    => 'admin@kontrakan.com',
            'password' => Hash::make('password'),
            'role'     => 'admin',
        ]);

        // Tenant users
        $user1 = User::create([
            'name'     => 'Budi Santoso',
            'email'    => 'budi@example.com',
            'password' => Hash::make('password'),
            'role'     => 'tenant',
        ]);
        $user2 = User::create([
            'name'     => 'Siti Rahayu',
            'email'    => 'siti@example.com',
            'password' => Hash::make('password'),
            'role'     => 'tenant',
        ]);
        $user3 = User::create([
            'name'     => 'Ahmad Fauzi',
            'email'    => 'ahmad@example.com',
            'password' => Hash::make('password'),
            'role'     => 'tenant',
        ]);
        $demoTenantUser = User::create([
            'name'     => 'Tenant Demo',
            'email'    => 'tenant@kontrakan.com',
            'password' => Hash::make('password'),
            'role'     => 'tenant',
        ]);

        // Property 1
        $prop1 = Property::create([
            'name'        => 'Kontrakan Indah Jaya',
            'address'     => 'Jl. Mawar No. 12, Kelurahan Sukamaju, Kecamatan Ciputat, Tangerang Selatan',
            'description' => 'Kontrakan nyaman dengan fasilitas lengkap, dekat pusat perbelanjaan dan transportasi umum.',
            'total_rooms' => 6,
        ]);

        // Property 2
        $prop2 = Property::create([
            'name'        => 'Kontrakan Maju Bersama',
            'address'     => 'Jl. Anggrek Raya No. 5, Kelurahan Pondok Jaya, Depok',
            'description' => 'Kontrakan strategis di area perkotaan, akses mudah ke stasiun dan kampus.',
            'total_rooms' => 4,
        ]);

        // Rooms for Property 1
        $rooms1 = [];
        $roomData = [
            ['room_number' => 'A1', 'floor' => 'Lantai 1', 'monthly_rent' => 1200000, 'status' => 'ditempati'],
            ['room_number' => 'A2', 'floor' => 'Lantai 1', 'monthly_rent' => 1200000, 'status' => 'ditempati'],
            ['room_number' => 'A3', 'floor' => 'Lantai 1', 'monthly_rent' => 1200000, 'status' => 'tersedia'],
            ['room_number' => 'B1', 'floor' => 'Lantai 2', 'monthly_rent' => 1500000, 'status' => 'ditempati'],
            ['room_number' => 'B2', 'floor' => 'Lantai 2', 'monthly_rent' => 1500000, 'status' => 'perawatan'],
            ['room_number' => 'B3', 'floor' => 'Lantai 2', 'monthly_rent' => 1500000, 'status' => 'tersedia'],
        ];
        foreach ($roomData as $rd) {
            $rooms1[] = Room::create(array_merge($rd, ['property_id' => $prop1->id, 'description' => 'Kamar dengan kipas angin, kamar mandi dalam.']));
        }

        // Rooms for Property 2
        $rooms2 = [];
        $roomData2 = [
            ['room_number' => '01', 'floor' => 'Lantai 1', 'monthly_rent' => 1800000, 'status' => 'ditempati'],
            ['room_number' => '02', 'floor' => 'Lantai 1', 'monthly_rent' => 1800000, 'status' => 'tersedia'],
            ['room_number' => '03', 'floor' => 'Lantai 2', 'monthly_rent' => 2000000, 'status' => 'tersedia'],
            ['room_number' => '04', 'floor' => 'Lantai 2', 'monthly_rent' => 2000000, 'status' => 'tersedia'],
        ];
        foreach ($roomData2 as $rd) {
            $rooms2[] = Room::create(array_merge($rd, ['property_id' => $prop2->id, 'description' => 'Kamar AC, kamar mandi dalam, dapur bersama.']));
        }

        // Tenants
        $tenant1 = Tenant::create([
            'user_id'      => $user1->id,
            'room_id'      => $rooms1[0]->id,
            'name'         => 'Budi Santoso',
            'phone'        => '081234567890',
            'ktp_number'   => '3171010101800001',
            'email'        => 'budi@example.com',
            'move_in_date' => '2024-01-01',
            'status'       => 'aktif',
        ]);
        $tenant2 = Tenant::create([
            'user_id'      => $user2->id,
            'room_id'      => $rooms1[1]->id,
            'name'         => 'Siti Rahayu',
            'phone'        => '085678901234',
            'ktp_number'   => '3171020202900002',
            'email'        => 'siti@example.com',
            'move_in_date' => '2024-03-15',
            'status'       => 'aktif',
        ]);
        $tenant3 = Tenant::create([
            'user_id'      => $user3->id,
            'room_id'      => $rooms1[3]->id,
            'name'         => 'Ahmad Fauzi',
            'phone'        => '089876543210',
            'ktp_number'   => '3171030303950003',
            'email'        => 'ahmad@example.com',
            'move_in_date' => '2024-06-01',
            'status'       => 'aktif',
        ]);
        $tenant4 = Tenant::create([
            'room_id'      => $rooms2[0]->id,
            'name'         => 'Dewi Kartika',
            'phone'        => '082345678901',
            'ktp_number'   => '3171040404920004',
            'email'        => 'dewi@example.com',
            'move_in_date' => '2025-01-10',
            'status'       => 'aktif',
        ]);
        $tenant5 = Tenant::create([
            'user_id'      => $demoTenantUser->id,
            'room_id'      => $rooms2[2]->id,
            'name'         => 'Tenant Demo',
            'phone'        => '081100220033',
            'ktp_number'   => '3171050505960005',
            'email'        => 'tenant@kontrakan.com',
            'move_in_date' => '2026-05-01',
            'status'       => 'aktif',
            'notes'        => 'Akun demo tenant untuk mencoba dashboard penyewa.',
        ]);

        // Bills - last 3 months for each tenant
        $tenants = [$tenant1, $tenant2, $tenant3, $tenant4, $tenant5];
        $months  = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
        foreach ($tenants as $idx => $tenant) {
            $room = Room::find($tenant->room_id);
            for ($m = 2; $m >= 0; $m--) {
                $date    = Carbon::now()->subMonths($m)->startOfMonth();
                $dueDate = $date->copy()->addDays(10);
                $status  = $m > 0 ? 'lunas' : ($idx % 2 === 0 ? 'lunas' : 'belum bayar');
                $paidAt  = $status === 'lunas' ? $dueDate->copy()->subDays(2) : null;

                $monthName = $months[$date->month - 1];
                $yearName  = $date->year;

                $bill = Bill::create([
                    'tenant_id'   => $tenant->id,
                    'room_id'     => $room->id,
                    'bill_date'   => $date->toDateString(),
                    'due_date'    => $dueDate->toDateString(),
                    'amount'      => $room->monthly_rent,
                    'description' => "Tagihan sewa {$monthName} {$yearName}",
                    'status'      => $status,
                    'paid_at'     => $paidAt,
                ]);

                if ($status === 'lunas') {
                    Payment::create([
                        'bill_id'        => $bill->id,
                        'amount'         => $room->monthly_rent,
                        'payment_method' => 'transfer',
                        'notes'          => 'Transfer bank BCA',
                        'verified_at'    => $paidAt,
                    ]);
                }
            }
        }
    }
}
