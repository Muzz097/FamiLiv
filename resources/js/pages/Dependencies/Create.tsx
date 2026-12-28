import { Head, useForm } from '@inertiajs/react';
import AuthenticatedLayout from '@/layouts/AuthenticatedLayout';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card } from '@/components/ui/card';

interface Responsibility {
  id: number;
  title: string;
  owner: {
    user: { id: number; name: string };
  };
}

interface PageProps {
  household: { id: number; name: string };
  responsibilities: Responsibility[];
}

export default function CreateDependency({
  household,
  responsibilities,
}: PageProps) {
  const { data, setData, post, errors, processing } = useForm({
    source_responsibility_id: '',
    dependent_responsibility_id: '',
    relation_type: 'must_complete_first',
    explanation: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    post(route('households.dependencies.store', household.id));
  };

  return (
    <AuthenticatedLayout>
      <Head title="Create Dependency" />

      <div className="py-12">
        <div className="mx-auto max-w-2xl sm:px-6 lg:px-8">
          <h1 className="mb-6 text-3xl font-bold text-gray-900">
            Create Responsibility Dependency
          </h1>

          <form onSubmit={handleSubmit} className="space-y-6 rounded-lg bg-white p-6 shadow">
            {/* Instructions */}
            <Card className="bg-blue-50 p-4">
              <p className="text-sm text-blue-900">
                Define how one responsibility relates to another. This helps the system understand impact when disruptions occur.
              </p>
            </Card>

            {/* Source Responsibility */}
            <div>
              <Label htmlFor="source_responsibility_id">
                Source Responsibility *
              </Label>
              <p className="mb-2 text-sm text-gray-600">
                The responsibility that must happen first or enables the other
              </p>
              <Select
                value={data.source_responsibility_id}
                onValueChange={(value) => setData('source_responsibility_id', value)}
              >
                <SelectTrigger id="source_responsibility_id" className="mt-1">
                  <SelectValue placeholder="Select a responsibility" />
                </SelectTrigger>
                <SelectContent>
                  {responsibilities.map((resp) => (
                    <SelectItem key={resp.id} value={resp.id.toString()}>
                      {resp.title} (Owner: {resp.owner.user.name})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.source_responsibility_id && (
                <p className="mt-1 text-sm text-red-600">
                  {errors.source_responsibility_id}
                </p>
              )}
            </div>

            {/* Relation Type */}
            <div>
              <Label htmlFor="relation_type">Relationship Type *</Label>
              <Select
                value={data.relation_type}
                onValueChange={(value) => setData('relation_type', value)}
              >
                <SelectTrigger id="relation_type" className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="must_complete_first">
                    Must Complete First
                  </SelectItem>
                  <SelectItem value="blocks">Blocks</SelectItem>
                  <SelectItem value="enables">Enables</SelectItem>
                  <SelectItem value="requires">Requires</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Dependent Responsibility */}
            <div>
              <Label htmlFor="dependent_responsibility_id">
                Dependent Responsibility *
              </Label>
              <p className="mb-2 text-sm text-gray-600">
                The responsibility that depends on the source
              </p>
              <Select
                value={data.dependent_responsibility_id}
                onValueChange={(value) => setData('dependent_responsibility_id', value)}
              >
                <SelectTrigger id="dependent_responsibility_id" className="mt-1">
                  <SelectValue placeholder="Select a responsibility" />
                </SelectTrigger>
                <SelectContent>
                  {responsibilities.map((resp) => (
                    <SelectItem key={resp.id} value={resp.id.toString()}>
                      {resp.title} (Owner: {resp.owner.user.name})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.dependent_responsibility_id && (
                <p className="mt-1 text-sm text-red-600">
                  {errors.dependent_responsibility_id}
                </p>
              )}
            </div>

            {/* Explanation */}
            <div>
              <Label htmlFor="explanation">Explanation (Optional)</Label>
              <Textarea
                id="explanation"
                value={data.explanation}
                onChange={(e) => setData('explanation', e.target.value)}
                className="mt-1"
                placeholder="Explain why these responsibilities are related"
                rows={4}
              />
            </div>

            {/* Submit */}
            <div className="flex gap-3">
              <Button type="submit" disabled={processing}>
                Create Dependency
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => window.history.back()}
              >
                Cancel
              </Button>
            </div>
          </form>
        </div>
      </div>
    </AuthenticatedLayout>
  );
}
