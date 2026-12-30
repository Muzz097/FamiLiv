<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('responsibilities', function (Blueprint $table) {
            $table->id();
            $table->foreignId('household_id')->constrained()->cascadeOnDelete();
            $table->string('title');
            $table->text('description')->nullable();
            $table->foreignId('owner_membership_id')->constrained('household_memberships')->cascadeOnDelete();
            $table->foreignId('backup_membership_id')->nullable()->constrained('household_memberships')->nullableOnDelete();
            $table->string('category')->nullable();
            $table->enum('status', ['planned', 'active', 'completed', 'cancelled'])->default('planned');
            $table->dateTime('scheduled_start_at')->nullable();
            $table->dateTime('due_at')->nullable();
            $table->unsignedInteger('estimated_duration_minutes')->nullable();
            $table->enum('effort_level', ['low', 'medium', 'high'])->nullable();
            $table->unsignedTinyInteger('planning_load')->nullable()->comment('1-10 scale');
            $table->unsignedTinyInteger('coordination_load')->nullable()->comment('1-10 scale');
            $table->enum('priority', ['low', 'medium', 'high', 'critical'])->default('medium');
            $table->foreignId('created_by')->constrained('users')->cascadeOnDelete();
            $table->timestamps();

            // Indexes for common queries
            $table->index(['household_id', 'status']);
            $table->index(['household_id', 'due_at']);
            $table->index(['owner_membership_id']);
            $table->index(['backup_membership_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('responsibilities');
    }
};
