<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('orders', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->string('invoice_number')->unique();
            $table->decimal('total_price', 12, 2)->default(0);
            $table->enum('status', ['pending', 'processing', 'shipped', 'completed'])->default('pending');
            $table->text('shipping_address');
            $table->enum('payment_method', ['bank_transfer', 'cash_on_delivery', 'ewallet'])->default('bank_transfer');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('orders');
    }
};
