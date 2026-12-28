import { Head, Link } from '@inertiajs/react';
import AuthenticatedLayout from '@/layouts/AuthenticatedLayout';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface Dependency {
  id: number;
  sourceResponsibility: { id: number; title: string };
  dependentResponsibility: { id: number; title: string };
  relation_type: string;
  explanation?: string;
  confirmed_at?: string;
  confirmed_by?: { id: number; name: string };
  created_at: string;
}

interface PageProps {
  household: { id: number; name: string };
  dependencies: {
    data: Dependency[];
    links: { next?: string; prev?: string };
  };
}

const relationTypeLabels: Record<string, string> = {
  must_complete_first: 'Must Complete First',
  blocks: 'Blocks',
  enables: 'Enables',
  requires: 'Requires',
};

export default function DependencyIndex({
  household,
  dependencies,
}: PageProps) {
  return (
    <AuthenticatedLayout>
      <Head title="Dependencies" />

      <div className="py-12">
        <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
          <div className="mb-6 flex items-center justify-between">
            <h1 className="text-3xl font-bold text-gray-900">Responsibility Dependencies</h1>
            <Link
              href={route('households.dependencies.create', household.id)}
            >
              <Button>Create Dependency</Button>
            </Link>
          </div>

          {dependencies.data.length === 0 ? (
            <Card className="p-12 text-center">
              <p className="text-gray-500">
                No dependencies yet. Create one to map responsibility relationships.
              </p>
            </Card>
          ) : (
            <div className="space-y-4">
              {dependencies.data.map((dependency) => (
                <Link
                  key={dependency.id}
                  href={route('households.dependencies.show', [
                    household.id,
                    dependency.id,
                  ])}
                >
                  <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-3">
                          <span className="text-sm font-medium text-gray-700">
                            {dependency.sourceResponsibility.title}
                          </span>
                          <Badge className="bg-blue-100 text-blue-800">
                            {relationTypeLabels[dependency.relation_type]}
                          </Badge>
                          <span className="text-sm font-medium text-gray-700">
                            {dependency.dependentResponsibility.title}
                          </span>
                        </div>
                        {dependency.explanation && (
                          <p className="text-sm text-gray-600 mb-2">
                            {dependency.explanation}
                          </p>
                        )}
                        <div className="flex gap-3 text-xs text-gray-500">
                          {dependency.confirmed_at ? (
                            <span className="text-green-600">
                              ✓ Confirmed by {dependency.confirmed_by?.name}
                            </span>
                          ) : (
                            <span className="text-yellow-600">Pending confirmation</span>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        {!dependency.confirmed_at && (
                          <Button size="sm" variant="default">
                            Confirm
                          </Button>
                        )}
                        <Button size="sm" variant="destructive">
                          Delete
                        </Button>
                      </div>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </AuthenticatedLayout>
  );
}
