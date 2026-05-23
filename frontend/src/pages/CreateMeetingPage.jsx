import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { meetingService } from '@/services/meetingService';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { ArrowLeft, Sparkles, Video } from 'lucide-react';

const CreateMeetingPage = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      title: '',
      scheduledAt: '',
      duration: 60,
      password: '',
      waitingRoomEnabled: true,
    },
  });

  const createMutation = useMutation({
    mutationFn: meetingService.createMeeting,
    onSuccess: (meeting) => {
      queryClient.invalidateQueries({ queryKey: ['meetings'] });
      toast.success('Your space is live — share the code from the room.');
      navigate(`/meeting/${meeting._id}`);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Could not create meeting');
    },
  });

  const onSubmit = (data) => {
    createMutation.mutate({
      title: data.title.trim(),
      scheduledAt: data.scheduledAt || null,
      duration: Number(data.duration) || 60,
      password: data.password?.trim() || null,
      waitingRoomEnabled: Boolean(data.waitingRoomEnabled),
    });
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950 py-10 px-4 sm:px-6 lg:px-8">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(120,119,198,0.35),transparent)]" />
      <div className="pointer-events-none absolute bottom-0 right-0 h-96 w-96 rounded-full bg-fuchsia-600/20 blur-3xl" />
      <div className="pointer-events-none absolute top-1/3 left-0 h-72 w-72 rounded-full bg-cyan-500/15 blur-3xl" />

      <div className="relative mx-auto max-w-lg">
        <Link
          to="/meetings"
          className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-slate-400 transition-colors hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to meetings
        </Link>

        <div className="mb-8 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-500 shadow-lg shadow-violet-500/30">
            <Video className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
              New room
            </h1>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-400">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              One tap to a vibe-coded session
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-6 shadow-2xl shadow-black/40 backdrop-blur-xl sm:p-8">
          <div className="mb-6 border-b border-white/5 pb-4">
            <h2 className="text-xl font-semibold text-white">Details</h2>
            <p className="mt-1 text-sm text-slate-400">
              Title is required; everything else keeps sensible defaults.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div className="[&_label]:text-slate-300 [&_input]:border-white/10 [&_input]:bg-white/5 [&_input]:text-white [&_input]:placeholder:text-slate-500">
              <Input
                label="Room title"
                placeholder="Design sync, standup, hangout…"
                {...register('title', {
                  required: 'Give your room a name',
                  minLength: { value: 2, message: 'At least 2 characters' },
                })}
                error={errors.title?.message}
              />
            </div>

            <div className="[&_label]:text-slate-300 [&_input]:border-white/10 [&_input]:bg-white/5 [&_input]:text-white">
              <Input
                label="Schedule (optional)"
                type="datetime-local"
                {...register('scheduledAt')}
              />
            </div>

            <div className="[&_label]:text-slate-300 [&_input]:border-white/10 [&_input]:bg-white/5 [&_input]:text-white">
              <Input
                label="Duration (minutes)"
                type="number"
                min={15}
                max={480}
                {...register('duration', {
                  min: { value: 15, message: 'Minimum 15 minutes' },
                  max: { value: 480, message: 'Maximum 8 hours' },
                })}
                error={errors.duration?.message}
              />
            </div>

            <div className="[&_label]:text-slate-300 [&_input]:border-white/10 [&_input]:bg-white/5 [&_input]:text-white [&_input]:placeholder:text-slate-500">
              <Input
                label="Room password (optional)"
                type="password"
                autoComplete="new-password"
                placeholder="Leave empty for open rooms"
                {...register('password')}
              />
            </div>

            <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-white/10 bg-white/5 p-4 transition-colors hover:bg-white/[0.07]">
              <input
                type="checkbox"
                className="mt-1 h-4 w-4 rounded border-white/20 bg-white/10 text-violet-500 focus:ring-violet-500/50"
                {...register('waitingRoomEnabled')}
              />
              <span>
                <span className="block text-sm font-medium text-white">Waiting room</span>
                <span className="mt-0.5 block text-xs text-slate-400">
                  Guests wait for you to admit them — great for public links.
                </span>
              </span>
            </label>

            <Button
              type="submit"
              className="w-full !rounded-xl !py-3 font-semibold shadow-lg shadow-violet-600/25"
              loading={createMutation.isLoading}
              disabled={createMutation.isLoading}
            >
              Create & enter room
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateMeetingPage;
