import { Head, Link } from '@inertiajs/react';
import AuthenticatedLayout from '@/layouts/AuthenticatedLayout';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatDistanceToNow } from 'date-fns';

interface Availability {
  id: number;
  membership: {
    user: { id: number; name: string };
  };
  starts_at: string;
  ends_at: string;
  status: 'available' | 'limited' | 'unavailable';
  reason_category?: string;
  capacity_percentage?: number;
  created_at: string;
}

interface PageProps {
  household: { id: number; name: string };
  availabilities: {
    data: Availability[];
    links: { next?: string; prev?: string };
  };
}

const statusColors: Record<string, string> = {
  available: 'bg-green-100 text-green-800',
  limited: 'bg-yellow-100 text-yellow-800',
  unavailable: 'bg-red-100 text-red-800',
};

export default function AvailabilityIndex({
  household,
  availabilities,
}: PageProps) {
  return (
    <AuthenticatedLayout>
      <Head title="Availability" />

      <div className="py-12">
        <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
          <div className="mb-6 flex items-center justify-between">
            <h1 className="text-3xl font-bold text-gray-900">Member Availability</h1>
            <Link
              href={route('households.availability.create', household.id)}
            >
              <Button>Record Availability</Button>
            </Link>
          </div>

          {availabilities.data.length === 0 ? (
            <Card className="p-12 text-center">
              <p className="text-gray-500">
                No availability records yet. Record a member's availability to get started.
              </p>
            </Card>
          ) : (
            <div className="space-y-4">
              {availabilities.data.map((availability) => (
                <Card key={availability.id} className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h2 className="text-lg font-semibold text-gray-900">
                          {availability.membership.user.name}
                        </h2>
                        <Badge className={statusColors[availability.status]}>
                          {availability.status === 'limited'
                            ? `Limited (${availability.capacity_percentage}%)`
                            : availability.status}
                        </Badge>
                      </div>
                      <div className="flex flex-col gap-2 text-sm text-gray-600">
                        <div>
                          <span className="font-medium">Window:</span>{' '}
                          {new Date(availability.starts_at).toLocaleString()} to{' '}
                          {new Date(availability.ends_at).toLocaleString()}
                        </div>
                        {availability.reason_category && (
                          <div>
                            <span className="font-medium">Reason:</span>{' '}
                            {availability.reason_category}
                          </div>
                        )}
                        <div>
                          <span className="font-medium">Recorded:</span>{' '}
                          {formatDistanceToNow(new Date(availability.created_at), {
                            addSuffix: true,
                          })}
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Link
                        href={route('households.availability.edit', [
                          household.id,
                          availability.id,
                        ])}
                      >
                        <Button size="sm">Edit</Button>
                      </Link>
                      <Button size="sm" variant="destructive">
                        Delete
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </AuthenticatedLayout>
  );
}
