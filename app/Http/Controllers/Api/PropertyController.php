<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Property;
use Illuminate\Http\Request;

class PropertyController extends Controller
{
    public function index()
    {
        $properties = Property::withCount('rooms')->latest()->get();
        return response()->json($properties);
    }

    public function store(Request $request)
    {
        $request->validate([
            'name'        => 'required|string|max:255',
            'address'     => 'required|string',
            'description' => 'nullable|string',
            'total_rooms' => 'nullable|integer|min:0',
        ]);

        $property = Property::create($request->only(['name', 'address', 'description', 'total_rooms']));

        return response()->json($property, 201);
    }

    public function show(Property $property)
    {
        return response()->json($property->load('rooms'));
    }

    public function update(Request $request, Property $property)
    {
        $request->validate([
            'name'        => 'sometimes|string|max:255',
            'address'     => 'sometimes|string',
            'description' => 'nullable|string',
            'total_rooms' => 'nullable|integer|min:0',
        ]);

        $property->update($request->only(['name', 'address', 'description', 'total_rooms']));

        return response()->json($property);
    }

    public function destroy(Property $property)
    {
        $property->delete();
        return response()->json(['message' => 'Properti berhasil dihapus.']);
    }
}
