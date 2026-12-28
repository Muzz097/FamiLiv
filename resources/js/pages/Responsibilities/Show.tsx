import { Head, Link } from '@inertiajs/react';
import AuthenticatedLayout from '@/layouts/AuthenticatedLayout';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface Responsibility {
  id: number;
  title: string;
  description?: string;
  status: 'planned' | 'active' | 'completed' | 'cancelled';
  priority: 'low' | 'medium' | 'high' | 'critical';
  owner: {
    user: { id: number; name: string };
  };
  backup?: {
    user: { id: number; name: string };
  } | null;
  due_at?: string;
  estimated_duration_minutes?: number;
  effort_level?: string;
  planning_load?: number;
  coordination_load?: number;
  outgoingDependencies: Array<{
    id: number;
    dependentResponsibility: { id: number; title: string };
  }>;
  incomingDependencies: Array<{
    id: number;
    sourceResponsibility: { id: number; title: string };
  }>;
}

interface PageProps {
  household: { id: number; name: string };
  responsibility: Responsibility;
}

const statusColors: Record<string, string> = {
  planned: 'bg-blue-100 text-blue-800',
  active: 'bg-green-100 text-green-800',
  completed: 'bg-gray-100 text-gray-800',
  cancelled: 'bg-red-100 text-red-800',
};

export default function ShowResponsibility({ household, responsibility }: PageProps) {
  return (
    <AuthenticatedLayout>
      <Head title={responsibility.title} />

      <div className="py-12">
        <div className="mx-auto max-w-4xl sm:px-6 lg:px-8">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{responsibility.title}</h1>
              <div className="mt-2 flex gap-2">
                <Badge className={statusColors[responsibility.status]}>
                  {responsibility.status}
                </Badge>
                <Badge>Priority: {responsibility.priority}</Badge>
              </div>
            </div>
            <div className="flex gap-2">
              <Link
                href={route('households.responsibilities.edit', [
                  household.id,
                  responsibility.id,
                ])}
              >
                <Button>Edit</Button>
              </Link>
              <Button variant="destructive">Delete</Button>
            </div>
          </div>

          <div className="space-y-6">
            {responsibility.description && (
              <Card className="p-6">
                <h2 className="mb-2 text-lg font-semibold">Description</h2>
                <p className="text-gray-700">{responsibility.description}</p>
              </Card>
            )}

            <Card className="p-6">
              <h2 className="mb-4 text-lg font-semibold">Assignment</h2>
              <div className="space-y-3">
                <div>
                  <span className="text-sm text-gray-600">Primary Owner:</span>
                  <p className="font-medium">{responsibility.owner.user.name}</p>
                </div>
                {responsibility.backup && (
                  <div>
                    <span className="text-sm text-gray-600">Backup:</span>
                    <p className="font-medium">{responsibility.backup.user.name}</p>
                  </div>
                )}
              </div>
            </Card>

            {(responsibility.due_at ||
              responsibility.estimated_duration_minutes ||
              responsibility.effort_level) && (
              <Card className="p-6">
                <h2 className="mb-4 text-lg font-semibold">Schedule & Effort</h2>
                <div className="grid grid-cols-2 gap-4">
                  {responsibility.due_at && (
                    <div>
                      <span className="text-sm text-gray-600">Due Date:</span>
                      <p className="font-medium">
                        {new Date(responsibility.due_at).toLocaleDateString()}
                      </p>
                    </div>
                  )}
                  {responsibility.estimated_duration_minutes && (
                    <div>
                      <span className="text-sm text-gray-600">Duration:</span>
                      <p className="font-medium">
                        {responsibility.estimated_duration_minutes} minutes
                      </p>
                    </div>
                  )}
                  {responsibility.effort_level && (
                    <div>
                      <span className="text-sm text-gray-600">Effort Level:</span>
                      <p className="font-medium capitalize">{responsibility.effort_level}</p>
                    </div>
                  )}
                </div>
              </Card>
            )}

            {(responsibility.outgoingDependencies.length > 0 ||
              responsibility.incomingDependencies.length > 0) && (
              <Card className="p-6">
                <h2 className="mb-4 text-lg font-semibold">Dependencies</h2>
                {responsibility.outgoingDependencies.length > 0 && (
                  <div className="mb-4">
                    <h3 className="text-sm font-medium text-gray-700">Must complete before:</h3>
                    <ul className="mt-2 space-y-1">
                      {responsibility.outgoingDependencies.map((dep) => (
                        <li key={dep.id}>
                          <Link
                            href={route('households.responsibilities.show', [
                              household.id,
                              dep.dependentResponsibility.id,
                            ])}
                            className="text-blue-600 hover:text-blue-800"
                          >
                            {dep.dependentResponsibility.title}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {responsibility.incomingDependencies.length > 0 && (
                  <div>
                    <h3 className="text-sm font-medium text-gray-700">Depends on:</h3>
                    <ul className="mt-2 space-y-1">
                      {responsibility.incomingDependencies.map((dep) => (
                        <li key={dep.id}>
                          <Link
                            href={route('households.responsibilities.show', [
                              household.id,
                              dep.sourceResponsibility.id,
                            ])}
                            className="text-blue-600 hover:text-blue-800"
                          >
                            {dep.sourceResponsibility.title}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </Card>
            )}
          </div>
        </div>
      </div>
    </AuthenticatedLayout>
  );
}
