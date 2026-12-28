import { Head, useForm } from '@inertiajs/react';
import AuthenticatedLayout from '@/layouts/AuthenticatedLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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

interface Member {
  id: number;
  user: { id: number; name: string };
}

interface PageProps {
  household: { id: number; name: string };
  members: Member[];
}

export default function CreateAvailability({ household, members }: PageProps) {
  const { data, setData, post, errors, processing } = useForm({
    membership_id: '',
    starts_at: '',
    ends_at: '',
    status: 'available',
    reason_category: '',
    note: '',
    capacity_percentage: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    post(route('households.availability.store', household.id));
  };

  return (
    <AuthenticatedLayout>
      <Head title="Record Availability" />

      <div className="py-12">
        <div className="mx-auto max-w-2xl sm:px-6 lg:px-8">
          <h1 className="mb-6 text-3xl font-bold text-gray-900">
            Record Member Availability
          </h1>

          <form onSubmit={handleSubmit} className="space-y-6 rounded-lg bg-white p-6 shadow">
            {/* Instructions */}
            <Card className="bg-blue-50 p-4">
              <p className="text-sm text-blue-900">
                Record a member's availability for a time window. Use this to indicate when members are available, limited, or unavailable.
              </p>
            </Card>

            {/* Member */}
            <div>
              <Label htmlFor="membership_id">Member *</Label>
              <Select
                value={data.membership_id}
                onValueChange={(value) => setData('membership_id', value)}
              >
                <SelectTrigger id="membership_id" className="mt-1">
                  <SelectValue placeholder="Select a member" />
                </SelectTrigger>
                <SelectContent>
                  {members.map((member) => (
                    <SelectItem key={member.id} value={member.id.toString()}>
                      {member.user.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.membership_id && (
                <p className="mt-1 text-sm text-red-600">{errors.membership_id}</p>
              )}
            </div>

            {/* Status */}
            <div>
              <Label htmlFor="status">Status *</Label>
              <Select
                value={data.status}
                onValueChange={(value) => setData('status', value)}
              >
                <SelectTrigger id="status" className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="available">Available</SelectItem>
                  <SelectItem value="limited">Limited Capacity</SelectItem>
                  <SelectItem value="unavailable">Unavailable</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Time Window */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="starts_at">Start Date & Time *</Label>
                <Input
                  id="starts_at"
                  type="datetime-local"
                  value={data.starts_at}
                  onChange={(e) => setData('starts_at', e.target.value)}
                  className="mt-1"
                />
                {errors.starts_at && (
                  <p className="mt-1 text-sm text-red-600">{errors.starts_at}</p>
                )}
              </div>
              <div>
                <Label htmlFor="ends_at">End Date & Time *</Label>
                <Input
                  id="ends_at"
                  type="datetime-local"
                  value={data.ends_at}
                  onChange={(e) => setData('ends_at', e.target.value)}
                  className="mt-1"
                />
                {errors.ends_at && (
                  <p className="mt-1 text-sm text-red-600">{errors.ends_at}</p>
                )}
              </div>
            </div>

            {/* Capacity for Limited */}
            {data.status === 'limited' && (
              <div>
                <Label htmlFor="capacity_percentage">Capacity (%)</Label>
                <Input
                  id="capacity_percentage"
                  type="number"
                  min="0"
                  max="100"
                  value={data.capacity_percentage}
                  onChange={(e) => setData('capacity_percentage', e.target.value)}
                  className="mt-1"
                  placeholder="e.g., 50"
                />
                {errors.capacity_percentage && (
                  <p className="mt-1 text-sm text-red-600">{errors.capacity_percentage}</p>
                )}
              </div>
            )}

            {/* Reason Category */}
            <div>
              <Label htmlFor="reason_category">Reason (Optional)</Label>
              <Select
                value={data.reason_category}
                onValueChange={(value) => setData('reason_category', value)}
              >
                <SelectTrigger id="reason_category" className="mt-1">
                  <SelectValue placeholder="Select a reason" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">None</SelectItem>
                  <SelectItem value="travel">Travel</SelectItem>
                  <SelectItem value="illness">Illness</SelectItem>
                  <SelectItem value="work_conflict">Work Conflict</SelectItem>
                  <SelectItem value="family_event">Family Event</SelectItem>
                  <SelectItem value="vacation">Vacation</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Note */}
            <div>
              <Label htmlFor="note">Additional Notes (Optional)</Label>
              <Textarea
                id="note"
                value={data.note}
                onChange={(e) => setData('note', e.target.value)}
                className="mt-1"
                placeholder="e.g., Business trip to Jakarta, expected back on the 15th"
                rows={3}
              />
              {errors.note && (
                <p className="mt-1 text-sm text-red-600">{errors.note}</p>
              )}
            </div>

            {/* Submit */}
            <div className="flex gap-3">
              <Button type="submit" disabled={processing}>
                Record Availability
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
