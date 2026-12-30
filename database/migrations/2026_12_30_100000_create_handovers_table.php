<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('handovers', function (Blueprint $table) {
            $table->id();
            $table->foreignId('household_id')->constrained()->cascadeOnDelete();
            $table->foreignId('responsibility_id')->constrained('responsibilities')->cascadeOnDelete();
            $table->foreignId('from_membership_id')->constrained('household_memberships')->cascadeOnDelete();
            $table->foreignId('to_membership_id')->constrained('household_memberships')->cascadeOnDelete();
            $table->foreignId('proposed_by_user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('decided_by_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->enum('status', ['pending', 'accepted', 'rejected', 'cancelled', 'expired'])->default('pending');
            $table->text('reason')->nullable();
            $table->text('decision_note')->nullable();
            $table->json('context_snapshot');
            $table->dateTime('proposed_at');
            $table->dateTime('expires_at')->nullable();
            $table->dateTime('decided_at')->nullable();
            $table->timestamps();

            $table->index(['household_id', 'status', 'proposed_at']);
            $table->index(['responsibility_id', 'status']);
            $table->index(['to_membership_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('handovers');
    }
};
