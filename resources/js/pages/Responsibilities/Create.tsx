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

interface Member {
  id: number;
  user: { id: number; name: string };
}

interface PageProps {
  household: { id: number; name: string };
  members: Member[];
}

export default function CreateResponsibility({ household, members }: PageProps) {
  const { data, setData, post, errors, processing } = useForm({
    title: '',
    description: '',
    owner_membership_id: '',
    backup_membership_id: '',
    category: '',
    status: 'planned',
    scheduled_start_at: '',
    due_at: '',
    estimated_duration_minutes: '',
    effort_level: '',
    planning_load: '',
    coordination_load: '',
    priority: 'medium',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    post(route('households.responsibilities.store', household.id));
  };

  return (
    <AuthenticatedLayout>
      <Head title="Create Responsibility" />

      <div className="py-12">
        <div className="mx-auto max-w-2xl sm:px-6 lg:px-8">
          <h1 className="mb-6 text-3xl font-bold text-gray-900">
            Create Responsibility
          </h1>

          <form onSubmit={handleSubmit} className="space-y-6 rounded-lg bg-white p-6 shadow">
            {/* Title */}
            <div>
              <Label htmlFor="title">Title *</Label>
              <Input
                id="title"
                type="text"
                value={data.title}
                onChange={(e) => setData('title', e.target.value)}
                className="mt-1"
                placeholder="e.g., Weekly grocery shopping"
              />
              {errors.title && <p className="mt-1 text-sm text-red-600">{errors.title}</p>}
            </div>

            {/* Description */}
            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={data.description}
                onChange={(e) => setData('description', e.target.value)}
                className="mt-1"
                placeholder="Additional details about this responsibility"
                rows={4}
              />
            </div>

            {/* Primary Owner */}
            <div>
              <Label htmlFor="owner_membership_id">Primary Responsible Member *</Label>
              <Select
                value={data.owner_membership_id}
                onValueChange={(value) => setData('owner_membership_id', value)}
              >
                <SelectTrigger id="owner_membership_id" className="mt-1">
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
              {errors.owner_membership_id && (
                <p className="mt-1 text-sm text-red-600">{errors.owner_membership_id}</p>
              )}
            </div>

            {/* Backup Member */}
            <div>
              <Label htmlFor="backup_membership_id">Backup Member (Optional)</Label>
              <Select
                value={data.backup_membership_id}
                onValueChange={(value) => setData('backup_membership_id', value)}
              >
                <SelectTrigger id="backup_membership_id" className="mt-1">
                  <SelectValue placeholder="Select a backup member" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">None</SelectItem>
                  {members.map((member) => (
                    <SelectItem key={member.id} value={member.id.toString()}>
                      {member.user.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Category */}
            <div>
              <Label htmlFor="category">Category</Label>
              <Input
                id="category"
                type="text"
                value={data.category}
                onChange={(e) => setData('category', e.target.value)}
                className="mt-1"
                placeholder="e.g., Home care, Childcare, Transportation"
              />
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
                  <SelectItem value="planned">Planned</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Schedule */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="scheduled_start_at">Start Date</Label>
                <Input
                  id="scheduled_start_at"
                  type="datetime-local"
                  value={data.scheduled_start_at}
                  onChange={(e) => setData('scheduled_start_at', e.target.value)}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="due_at">Due Date</Label>
                <Input
                  id="due_at"
                  type="datetime-local"
                  value={data.due_at}
                  onChange={(e) => setData('due_at', e.target.value)}
                  className="mt-1"
                />
              </div>
            </div>

            {/* Effort Estimates */}
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label htmlFor="estimated_duration_minutes">Duration (minutes)</Label>
                <Input
                  id="estimated_duration_minutes"
                  type="number"
                  value={data.estimated_duration_minutes}
                  onChange={(e) => setData('estimated_duration_minutes', e.target.value)}
                  className="mt-1"
                  placeholder="e.g., 60"
                />
              </div>
              <div>
                <Label htmlFor="effort_level">Effort Level</Label>
                <Select
                  value={data.effort_level}
                  onValueChange={(value) => setData('effort_level', value)}
                >
                  <SelectTrigger id="effort_level" className="mt-1">
                    <SelectValue placeholder="None" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">None</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="priority">Priority *</Label>
                <Select
                  value={data.priority}
                  onValueChange={(value) => setData('priority', value)}
                >
                  <SelectTrigger id="priority" className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="critical">Critical</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Load Estimates */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="planning_load">Planning Load (1-10)</Label>
                <Input
                  id="planning_load"
                  type="number"
                  min="1"
                  max="10"
                  value={data.planning_load}
                  onChange={(e) => setData('planning_load', e.target.value)}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="coordination_load">Coordination Load (1-10)</Label>
                <Input
                  id="coordination_load"
                  type="number"
                  min="1"
                  max="10"
                  value={data.coordination_load}
                  onChange={(e) => setData('coordination_load', e.target.value)}
                  className="mt-1"
                />
              </div>
            </div>

            {/* Submit */}
            <div className="flex gap-3">
              <Button type="submit" disabled={processing}>
                Create Responsibility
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
