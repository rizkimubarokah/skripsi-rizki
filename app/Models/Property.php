<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Property extends Model
{
    protected $fillable = ['name', 'address', 'description', 'total_rooms'];

    public function rooms(): HasMany
    {
        return $this->hasMany(Room::class);
    }
}
