import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/store/authStore';
import { authService } from '@/services/authService';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { Video } from 'lucide-react';

const mapUserFromAuthResponse = (data) => {
  const { accessToken, refreshToken, message, ...rest } = data;
  return {
    user: {
      _id: rest._id,
      name: rest.name,
      email: rest.email,
      avatar: rest.avatar,
      role: rest.role,
      isVerified: rest.isVerified,
    },
    accessToken,
    refreshToken,
  };
};

const RegisterPage = () => {
  const navigate = useNavigate();
  const { setAuth, setLoading } = useAuthStore();
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm();

  const registerMutation = useMutation({
    mutationFn: authService.register,
    onSuccess: (data) => {
      const { user, accessToken, refreshToken } = mapUserFromAuthResponse(data);
      setAuth(user, accessToken, refreshToken);
      toast.success(data.message || 'Account created');
      navigate('/dashboard', { replace: true });
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Registration failed');
    },
    onSettled: () => {
      setLoading(false);
    },
  });

  const onSubmit = (data) => {
    setLoading(true);
    registerMutation.mutate({
      name: data.name,
      email: data.email,
      password: data.password,
    });
  };

  const handleGoogleLogin = () => {
    authService.googleLogin();
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950 lg:grid lg:grid-cols-2">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(52,211,153,0.2),transparent)]" />
      <div className="pointer-events-none absolute top-1/3 right-0 h-72 w-72 rounded-full bg-violet-600/25 blur-3xl" />

      <div className="relative hidden flex-col justify-between border-r border-white/5 p-10 text-white lg:flex">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-cyan-500 shadow-lg shadow-emerald-500/30">
            <Video className="h-6 w-6 text-slate-900" />
          </div>
          <span className="font-display text-xl font-semibold tracking-tight">Meetify</span>
        </div>
        <div>
          <p className="font-display text-4xl font-bold leading-tight tracking-tight">
            Your space.
            <br />
            <span className="bg-gradient-to-r from-emerald-300 to-cyan-300 bg-clip-text text-transparent">
              Your energy.
            </span>
          </p>
          <p className="mt-6 max-w-md text-sm leading-relaxed text-slate-400">
            Spin up a room in seconds, invite with a link, and keep the vibe tight with waiting rooms and optional passwords.
          </p>
        </div>
        <p className="text-xs text-slate-500">© {new Date().getFullYear()} Meetify</p>
      </div>

      <div className="relative flex items-center justify-center px-4 py-16 sm:px-8">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center lg:text-left">
            <h1 className="font-display text-3xl font-bold text-white">Create account</h1>
            <p className="mt-2 text-sm text-slate-400">
              Already have one?{' '}
              <Link to="/login" className="font-medium text-cyan-300 hover:text-cyan-200">
                Sign in
              </Link>
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-6 shadow-2xl backdrop-blur-xl sm:p-8">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <div className="[&_label]:text-slate-300 [&_input]:border-white/10 [&_input]:bg-white/5 [&_input]:text-white [&_input]:placeholder:text-slate-500">
                <Input
                  label="Full name"
                  type="text"
                  autoComplete="name"
                  {...register('name', {
                    required: 'Name is required',
                    minLength: { value: 2, message: 'Name must be at least 2 characters' },
                  })}
                  error={errors.name?.message}
                />
              </div>

              <div className="[&_label]:text-slate-300 [&_input]:border-white/10 [&_input]:bg-white/5 [&_input]:text-white [&_input]:placeholder:text-slate-500">
                <Input
                  label="Email"
                  type="email"
                  autoComplete="email"
                  {...register('email', {
                    required: 'Email is required',
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: 'Invalid email address',
                    },
                  })}
                  error={errors.email?.message}
                />
              </div>

              <div className="[&_label]:text-slate-300 [&_input]:border-white/10 [&_input]:bg-white/5 [&_input]:text-white [&_input]:placeholder:text-slate-500">
                <Input
                  label="Password"
                  type="password"
                  autoComplete="new-password"
                  {...register('password', {
                    required: 'Password is required',
                    minLength: {
                      value: 6,
                      message: 'Password must be at least 6 characters',
                    },
                  })}
                  error={errors.password?.message}
                />
              </div>

              <div className="[&_label]:text-slate-300 [&_input]:border-white/10 [&_input]:bg-white/5 [&_input]:text-white [&_input]:placeholder:text-slate-500">
                <Input
                  label="Confirm password"
                  type="password"
                  autoComplete="new-password"
                  {...register('confirmPassword', {
                    required: 'Please confirm your password',
                    validate: (value) => value === watch('password') || 'Passwords do not match',
                  })}
                  error={errors.confirmPassword?.message}
                />
              </div>

              <label className="flex cursor-pointer items-start gap-3 text-sm text-slate-300">
                <input
                  type="checkbox"
                  className="mt-1 h-4 w-4 rounded border-white/20 bg-white/10 text-violet-500"
                  {...register('agreeTerms', {
                    required: 'You must agree to the terms',
                  })}
                />
                <span>
                  I agree to the{' '}
                  <Link to="/terms" className="text-cyan-300 hover:text-cyan-200">
                    Terms
                  </Link>{' '}
                  and{' '}
                  <Link to="/privacy" className="text-cyan-300 hover:text-cyan-200">
                    Privacy Policy
                  </Link>
                </span>
              </label>
              {errors.agreeTerms && (
                <p className="text-sm text-red-400">{errors.agreeTerms.message}</p>
              )}

              <Button
                type="submit"
                className="w-full !rounded-xl !py-3 font-semibold shadow-lg shadow-emerald-600/20"
                loading={registerMutation.isLoading}
                disabled={registerMutation.isLoading}
              >
                Create account
              </Button>
            </form>

            <div className="mt-8">
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-white/10" />
                </div>
                <div className="relative flex justify-center text-xs uppercase tracking-wider">
                  <span className="bg-slate-950/80 px-3 text-slate-500">Or</span>
                </div>
              </div>
              <Button
                type="button"
                variant="outline"
                className="mt-6 w-full !rounded-xl border-white/20 bg-transparent text-slate-100 hover:bg-white/10"
                onClick={handleGoogleLogin}
              >
                Continue with Google
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
