<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class AiConsultation extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'prompt',
        'ai_response',
        'recommended_product_ids',
    ];

    protected function casts(): array
    {
        return [
            'recommended_product_ids' => 'array',
        ];
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
