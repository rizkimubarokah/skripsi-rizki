<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Tenant;
use App\Models\Room;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class TenantController extends Controller
{
    public function index(Request $request)
    {
        $query = Tenant::with(['room.property']);

        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        return response()->json($query->latest()->get());
    }

    public function store(Request $request)
    {
        $request->validate([
            'name'         => 'required|string|max:255',
            'phone'        => 'nullable|string|max:20',
            'ktp_number'   => 'nullable|string|max:50',
            'email'        => 'nullable|email',
            'room_id'      => 'nullable|exists:rooms,id',
            'move_in_date' => 'nullable|date',
            'status'       => 'nullable|in:aktif,tidak aktif',
            'notes'        => 'nullable|string',
        ]);

        $payload = $request->only([
            'user_id', 'room_id', 'name', 'phone',
            'ktp_number', 'email', 'move_in_date',
            'move_out_date', 'status', 'notes',
        ]);

        if ($request->filled('email')) {
            $user = User::firstOrCreate(
                ['email' => $request->email],
                [
                    'name'     => $request->name,
                    'password' => Hash::make('password'),
                    'role'     => 'tenant',
                ]
            );

            $payload['user_id'] = $user->id;
        }

        $tenant = Tenant::create($payload);

        // Mark room as occupied
        if ($request->room_id) {
            Room::where('id', $request->room_id)
                ->update(['status' => 'ditempati']);
        }

        return response()->json($tenant->load('room.property'), 201);
    }

    public function show(Tenant $tenant)
    {
        $user = request()->user();

        if (! $user->isAdmin()) {
            $userTenant = $user->tenant;

            if (! $userTenant || $tenant->id !== $userTenant->id) {
                return response()->json([
                    'message' => 'Akses ditolak. Anda hanya dapat melihat data sendiri.',
                ], 403);
            }
        }

        return response()->json($tenant->load(['room.property', 'bills']));
    }

    public function update(Request $request, Tenant $tenant)
    {
        $request->validate([
            'name'          => 'sometimes|string|max:255',
            'phone'         => 'nullable|string|max:20',
            'ktp_number'    => 'nullable|string|max:50',
            'email'         => 'nullable|email',
            'room_id'       => 'nullable|exists:rooms,id',
            'move_in_date'  => 'nullable|date',
            'move_out_date' => 'nullable|date',
            'status'        => 'nullable|in:aktif,tidak aktif',
            'notes'         => 'nullable|string',
        ]);

        $oldRoomId = $tenant->room_id;
        $payload = $request->only([
            'room_id', 'name', 'phone', 'ktp_number', 'email',
            'move_in_date', 'move_out_date', 'status', 'notes',
        ]);

        if ($request->filled('email')) {
            $user = User::firstOrCreate(
                ['email' => $request->email],
                [
                    'name'     => $request->input('name', $tenant->name),
                    'password' => Hash::make('password'),
                    'role'     => 'tenant',
                ]
            );

            $payload['user_id'] = $user->id;
        }

        $tenant->update($payload);

        // Update room statuses if room changed
        if ($request->has('room_id')) {
            if ($oldRoomId && $oldRoomId !== $request->room_id) {
                Room::where('id', $oldRoomId)->update(['status' => 'tersedia']);
            }
            if ($request->room_id) {
                Room::where('id', $request->room_id)->update(['status' => 'ditempati']);
            }
        }

        return response()->json($tenant->load('room.property'));
    }

    public function destroy(Tenant $tenant)
    {
        // Free the room when tenant is deleted
        if ($tenant->room_id) {
            Room::where('id', $tenant->room_id)->update(['status' => 'tersedia']);
        }
        $tenant->delete();
        return response()->json(['message' => 'Data penyewa berhasil dihapus.']);
    }
}
