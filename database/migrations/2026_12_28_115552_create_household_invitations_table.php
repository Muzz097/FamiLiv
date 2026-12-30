<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('household_invitations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('household_id')->constrained()->onDelete('cascade');
            $table->string('email'); // Email yang diundang
            $table->string('token')->unique(); // Hashed token untuk keamanan
            $table->enum('role', ['adult_member', 'young_member', 'trusted_helper'])->default('adult_member');
            $table->enum('status', ['pending', 'accepted', 'rejected', 'revoked', 'expired'])->default('pending');
            $table->timestamp('expires_at');
            $table->foreignId('created_by')->constrained('users')->onDelete('restrict');
            $table->timestamp('accepted_at')->nullable();
            $table->foreignId('accepted_by')->nullable()->constrained('users')->onDelete('set null');
            $table->timestamps();

            // Indexes for common queries
            $table->index(['household_id', 'status']);
            $table->index(['email']);
            $table->index(['expires_at']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('household_invitations');
    }
};
