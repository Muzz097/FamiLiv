<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('responsibility_dependencies', function (Blueprint $table) {
            $table->id();
            $table->foreignId('household_id')->constrained()->cascadeOnDelete();
            $table->foreignId('source_responsibility_id')->constrained('responsibilities')->cascadeOnDelete();
            $table->foreignId('dependent_responsibility_id')->constrained('responsibilities')->cascadeOnDelete();
            $table->string('relation_type')->default('must_complete_first')->comment('must_complete_first, blocks, enables, etc');
            $table->text('explanation')->nullable();
            $table->foreignId('confirmed_by')->nullable()->constrained('users')->nullableOnDelete();
            $table->dateTime('confirmed_at')->nullable();
            $table->foreignId('created_by')->constrained('users')->cascadeOnDelete();
            $table->timestamps();

            // Unique constraint: one edge per pair
            $table->unique(['source_responsibility_id', 'dependent_responsibility_id']);

            // Indexes
            $table->index(['household_id']);
            $table->index(['source_responsibility_id']);
            $table->index(['dependent_responsibility_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('responsibility_dependencies');
    }
};
