import React, { useState } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { meetingService } from '@/services/meetingService';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { Video, Lock, ArrowLeft } from 'lucide-react';

const JoinMeetingPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const codeParam = searchParams.get('code') || '';
  const [requiresPassword, setRequiresPassword] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      meetingCode: codeParam,
    }
  });

  const joinMeetingMutation = useMutation({
    mutationFn: meetingService.joinMeeting,
    onSuccess: (data) => {
      if (data?.status === 'waiting') {
        toast.success(data.message || 'You are in the waiting room. The host will admit you soon.');
        return;
      }
      toast.success('Joined meeting successfully!');
      navigate(`/meeting/${data._id}`);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to join meeting');
    },
  });

  const validateMutation = useMutation({
    mutationFn: (code) => meetingService.validateMeetingCode(code),
    onSuccess: (res, meetingCode) => {
      if (res.isPasswordProtected) {
        setRequiresPassword(true);
        toast('This meeting is password protected', { icon: '🔐' });
      } else {
        joinMeetingMutation.mutate({ meetingCode });
      }
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Invalid meeting code');
    },
  });

  const onSubmit = (data) => {
    if (!requiresPassword) {
      validateMutation.mutate(data.meetingCode.trim());
    } else {
      joinMeetingMutation.mutate({
        meetingCode: data.meetingCode.trim(),
        password: data.password,
      });
    }
  };

  const meetingCode = watch('meetingCode');

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950 py-12 px-4 sm:px-6 lg:px-8">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(56,189,248,0.2),transparent)]" />
      <div className="pointer-events-none absolute bottom-0 left-1/4 h-80 w-80 rounded-full bg-violet-600/25 blur-3xl" />

      <div className="relative mx-auto max-w-md space-y-8">
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-400 transition-colors hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Dashboard
        </Link>

        <div className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 to-violet-600 shadow-lg shadow-cyan-500/30">
            <Video className="h-7 w-7 text-white" />
          </div>
          <h1 className="mt-6 font-display text-3xl font-bold tracking-tight text-white">
            Join a room
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Paste the code your host shared — it is usually 10 characters.
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-6 shadow-2xl backdrop-blur-xl sm:p-8">
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-white">Meeting access</h2>
            <p className="mt-1 text-sm text-slate-400">We will check the code before connecting you.</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="[&_label]:text-slate-300 [&_input]:border-white/10 [&_input]:bg-white/5 [&_input]:font-mono [&_input]:tracking-wider [&_input]:text-white [&_input]:placeholder:text-slate-500">
              <Input
                label="Meeting code"
                placeholder="e.g. 550e8400-e"
                {...register('meetingCode', {
                  required: 'Meeting code is required',
                  minLength: { value: 10, message: 'Code must be exactly 10 characters' },
                  maxLength: { value: 10, message: 'Code must be exactly 10 characters' },
                  pattern: {
                    value: /^[a-zA-Z0-9-]{10}$/,
                    message: 'Letters, numbers, or hyphen only',
                  },
                })}
                error={errors.meetingCode?.message}
              />
            </div>

            {requiresPassword && (
              <div className="space-y-4">
                <div className="flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-sm text-amber-100">
                  <Lock className="h-4 w-4 shrink-0 text-amber-300" />
                  This room is locked with a password.
                </div>

                <div className="[&_label]:text-slate-300 [&_input]:border-white/10 [&_input]:bg-white/5 [&_input]:text-white">
                  <Input
                    label="Password"
                    type="password"
                    autoComplete="off"
                    placeholder="Enter room password"
                    {...register('password', {
                      required: requiresPassword ? 'Password is required' : false,
                    })}
                    error={errors.password?.message}
                  />
                </div>
              </div>
            )}

            <div className="flex gap-3">
              <Button
                type="submit"
                className="flex-1 !rounded-xl font-semibold"
                loading={validateMutation.isLoading || joinMeetingMutation.isLoading}
                disabled={validateMutation.isLoading || joinMeetingMutation.isLoading}
              >
                {requiresPassword ? 'Join room' : 'Continue'}
              </Button>

              <Button
                type="button"
                variant="outline"
                className="!rounded-xl border-white/20 bg-transparent text-slate-200 hover:bg-white/10"
                onClick={() => {
                  setRequiresPassword(false);
                  navigate('/dashboard');
                }}
              >
                Cancel
              </Button>
            </div>
          </form>

          <p className="mt-8 text-center text-sm text-slate-400">
            Need a room?{' '}
            <Link to="/meetings/new" className="font-medium text-cyan-300 hover:text-cyan-200">
              Create one
            </Link>
          </p>
        </div>

        {meetingCode && meetingCode.length === 10 && !requiresPassword && (
          <div className="text-center">
            <Button
              variant="outline"
              size="sm"
              type="button"
              className="border-white/20 bg-white/5 text-slate-200 hover:bg-white/10"
              onClick={() => validateMutation.mutate(meetingCode.trim())}
              loading={validateMutation.isLoading}
            >
              Quick validate
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default JoinMeetingPage;
