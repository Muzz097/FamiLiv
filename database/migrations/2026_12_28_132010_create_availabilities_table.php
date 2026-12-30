<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('availabilities', function (Blueprint $table) {
            $table->id();
            $table->foreignId('household_id')->constrained()->cascadeOnDelete();
            $table->foreignId('membership_id')->constrained('household_memberships')->cascadeOnDelete();
            $table->dateTime('starts_at');
            $table->dateTime('ends_at');
            $table->enum('status', ['available', 'limited', 'unavailable'])->default('available');
            $table->string('reason_category')->nullable()->comment('broad category: travel, illness, work_conflict, etc');
            $table->text('note')->nullable();
            $table->unsignedTinyInteger('capacity_percentage')->nullable()->comment('for limited status: 0-100');
            $table->foreignId('created_by')->constrained('users')->cascadeOnDelete();
            $table->timestamps();

            // Indexes for common queries
            $table->index(['household_id', 'membership_id']);
            $table->index(['household_id', 'starts_at', 'ends_at']);
            $table->index(['membership_id', 'starts_at', 'ends_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('availabilities');
    }
};
