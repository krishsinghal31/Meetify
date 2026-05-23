import React from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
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

const LoginPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { setAuth, setLoading } = useAuthStore();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const loginMutation = useMutation({
    mutationFn: authService.login,
    onSuccess: (data) => {
      const { user, accessToken, refreshToken } = mapUserFromAuthResponse(data);
      setAuth(user, accessToken, refreshToken);
      toast.success('Welcome back');
      const next = searchParams.get('redirect');
      navigate(next ? decodeURIComponent(next) : '/dashboard', { replace: true });
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Login failed');
    },
    onSettled: () => {
      setLoading(false);
    },
  });

  const onSubmit = (data) => {
    setLoading(true);
    loginMutation.mutate(data);
  };

  const handleGoogleLogin = () => {
    authService.googleLogin();
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950 lg:grid lg:grid-cols-2">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(167,139,250,0.35),transparent)]" />
      <div className="pointer-events-none absolute bottom-0 right-0 h-[28rem] w-[28rem] rounded-full bg-fuchsia-600/20 blur-3xl" />

      <div className="relative hidden flex-col justify-between border-r border-white/5 p-10 text-white lg:flex">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 shadow-lg shadow-violet-500/40">
            <Video className="h-6 w-6 text-white" />
          </div>
          <span className="font-display text-xl font-semibold tracking-tight">Meetify</span>
        </div>
        <div>
          <p className="font-display text-4xl font-bold leading-tight tracking-tight">
            Video calls
            <br />
            <span className="bg-gradient-to-r from-cyan-300 to-violet-300 bg-clip-text text-transparent">
              that feel intentional.
            </span>
          </p>
          <p className="mt-6 max-w-md text-sm leading-relaxed text-slate-400">
            Glassy UI, crisp controls, and a room experience tuned for creative teams — not corporate beige.
          </p>
        </div>
        <p className="text-xs text-slate-500">© {new Date().getFullYear()} Meetify</p>
      </div>

      <div className="relative flex items-center justify-center px-4 py-16 sm:px-8">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center lg:text-left">
            <h1 className="font-display text-3xl font-bold text-white">Sign in</h1>
            <p className="mt-2 text-sm text-slate-400">
              New here?{' '}
              <Link to="/register" className="font-medium text-cyan-300 hover:text-cyan-200">
                Create an account
              </Link>
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-6 shadow-2xl backdrop-blur-xl sm:p-8">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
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
                  autoComplete="current-password"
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

              <div className="flex items-center justify-between gap-4">
                <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-300">
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded border-white/20 bg-white/10 text-violet-500"
                    {...register('rememberMe')}
                  />
                  Remember me
                </label>
                <Link to="/forgot-password" className="text-sm font-medium text-cyan-300 hover:text-cyan-200">
                  Forgot password?
                </Link>
              </div>

              <Button
                type="submit"
                className="w-full !rounded-xl !py-3 font-semibold shadow-lg shadow-violet-600/25"
                loading={loginMutation.isLoading}
                disabled={loginMutation.isLoading}
              >
                Sign in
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

export default LoginPage;
