<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Room;
use App\Models\Property;
use Illuminate\Http\Request;

class RoomController extends Controller
{
    public function index(Request $request)
    {
        $query = Room::with('property');

        if ($request->has('property_id')) {
            $query->where('property_id', $request->property_id);
        }
        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        return response()->json($query->latest()->get());
    }

    public function store(Request $request)
    {
        $request->validate([
            'property_id'  => 'required|exists:properties,id',
            'room_number'  => 'required|string|max:50',
            'floor'        => 'nullable|string|max:50',
            'monthly_rent' => 'required|numeric|min:0',
            'status'       => 'nullable|in:tersedia,ditempati,perawatan',
            'description'  => 'nullable|string',
        ]);

        $room = Room::create($request->only([
            'property_id', 'room_number', 'floor',
            'monthly_rent', 'status', 'description',
        ]));

        return response()->json($room->load('property'), 201);
    }

    public function show(Room $room)
    {
        return response()->json($room->load(['property', 'tenant']));
    }

    public function update(Request $request, Room $room)
    {
        $request->validate([
            'property_id'  => 'sometimes|exists:properties,id',
            'room_number'  => 'sometimes|string|max:50',
            'floor'        => 'nullable|string|max:50',
            'monthly_rent' => 'sometimes|numeric|min:0',
            'status'       => 'nullable|in:tersedia,ditempati,perawatan',
            'description'  => 'nullable|string',
        ]);

        $room->update($request->only([
            'property_id', 'room_number', 'floor',
            'monthly_rent', 'status', 'description',
        ]));

        return response()->json($room->load('property'));
    }

    public function destroy(Room $room)
    {
        $room->delete();
        return response()->json(['message' => 'Kamar berhasil dihapus.']);
    }
}
