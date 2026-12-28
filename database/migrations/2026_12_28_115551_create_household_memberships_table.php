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
        Schema::create('household_memberships', function (Blueprint $table) {
            $table->id();
            $table->foreignId('household_id')->constrained()->onDelete('cascade');
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->enum('role', ['owner', 'adult_member', 'young_member', 'trusted_helper'])->default('adult_member');
            $table->enum('status', ['active', 'invited', 'removed'])->default('active');
            $table->timestamp('joined_at')->nullable();
            $table->timestamps();

            // Unique constraint: one active membership per user per household
            $table->unique(['household_id', 'user_id']);

            // Indexes for common queries
            $table->index(['user_id']);
            $table->index(['household_id', 'status']);
            $table->index(['user_id', 'status']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('household_memberships');
    }
};
