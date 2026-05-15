<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Bill extends Model
{
    protected $fillable = [
        'tenant_id', 'room_id', 'bill_date', 'due_date',
        'amount', 'description', 'status', 'paid_at',
    ];

    protected $casts = [
        'bill_date' => 'date',
        'due_date'  => 'date',
        'paid_at'   => 'datetime',
        'amount'    => 'decimal:2',
    ];

    public function tenant(): BelongsTo
    {
        return $this->belongsTo(Tenant::class);
    }

    public function room(): BelongsTo
    {
        return $this->belongsTo(Room::class);
    }

    public function payment(): HasOne
    {
        return $this->hasOne(Payment::class);
    }
}
