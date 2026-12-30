<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('continuity_events', function (Blueprint $table) {
            $table->id();
            $table->foreignId('household_id')->constrained()->cascadeOnDelete();
            $table->foreignId('responsibility_id')->nullable()->constrained('responsibilities')->nullOnDelete();
            $table->foreignId('handover_id')->nullable()->constrained('handovers')->nullOnDelete();
            $table->string('event_type', 80);
            $table->foreignId('actor_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('actor_membership_id')->nullable()->constrained('household_memberships')->nullOnDelete();
            $table->json('metadata')->nullable();
            $table->dateTime('occurred_at');
            $table->timestamps();

            $table->index(['household_id', 'occurred_at']);
            $table->index(['responsibility_id', 'occurred_at']);
            $table->index(['handover_id', 'occurred_at']);
            $table->index(['household_id', 'event_type']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('continuity_events');
    }
};
