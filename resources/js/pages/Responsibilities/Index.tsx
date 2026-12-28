import { Head, Link, router } from '@inertiajs/react';
import AuthenticatedLayout from '@/layouts/AuthenticatedLayout';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatDistanceToNow } from 'date-fns';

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
  created_at: string;
}

interface PageProps {
  household: { id: number; name: string };
  responsibilities: {
    data: Responsibility[];
    links: { next?: string; prev?: string };
  };
}

const statusColors: Record<string, string> = {
  planned: 'bg-blue-100 text-blue-800',
  active: 'bg-green-100 text-green-800',
  completed: 'bg-gray-100 text-gray-800',
  cancelled: 'bg-red-100 text-red-800',
};

const priorityColors: Record<string, string> = {
  low: 'bg-gray-200 text-gray-700',
  medium: 'bg-yellow-200 text-yellow-700',
  high: 'bg-orange-200 text-orange-700',
  critical: 'bg-red-200 text-red-700',
};

export default function ResponsibilityIndex({
  household,
  responsibilities,
}: PageProps) {
  return (
    <AuthenticatedLayout>
      <Head title="Responsibilities" />

      <div className="py-12">
        <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
          <div className="mb-6 flex items-center justify-between">
            <h1 className="text-3xl font-bold text-gray-900">Responsibilities</h1>
            <Link
              href={route('households.responsibilities.create', household.id)}
            >
              <Button>Create Responsibility</Button>
            </Link>
          </div>

          {responsibilities.data.length === 0 ? (
            <Card className="p-12 text-center">
              <p className="text-gray-500">
                No responsibilities yet. Create one to get started.
              </p>
            </Card>
          ) : (
            <div className="space-y-4">
              {responsibilities.data.map((responsibility) => (
                <Link
                  key={responsibility.id}
                  href={route(
                    'households.responsibilities.show',
                    [household.id, responsibility.id]
                  )}
                >
                  <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h2 className="text-xl font-semibold text-gray-900">
                            {responsibility.title}
                          </h2>
                          <Badge className={statusColors[responsibility.status]}>
                            {responsibility.status}
                          </Badge>
                          <Badge className={priorityColors[responsibility.priority]}>
                            {responsibility.priority}
                          </Badge>
                        </div>
                        {responsibility.description && (
                          <p className="text-sm text-gray-600 mb-3">
                            {responsibility.description}
                          </p>
                        )}
                        <div className="flex gap-4 text-sm text-gray-500">
                          <span>Owner: {responsibility.owner.user.name}</span>
                          {responsibility.backup && (
                            <span>Backup: {responsibility.backup.user.name}</span>
                          )}
                          {responsibility.due_at && (
                            <span>
                              Due: {formatDistanceToNow(new Date(responsibility.due_at), { addSuffix: true })}
                            </span>
                          )}
                          {responsibility.estimated_duration_minutes && (
                            <span>
                              Duration: {responsibility.estimated_duration_minutes}m
                            </span>
                          )}
                        </div>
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
