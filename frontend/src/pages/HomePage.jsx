import React from 'react';
import { Link } from 'react-router-dom';
import Button from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { 
  Video, 
  Users, 
  Shield, 
  Clock, 
  MessageSquare, 
  Globe,
  ArrowRight,
  Star,
  CheckCircle
} from 'lucide-react';

const HomePage = () => {
  const features = [
    {
      icon: Video,
      title: "HD Video Quality",
      description: "Crystal-clear video with adaptive bandwidth for smooth meetings"
    },
    {
      icon: Users, 
      title: "Large Meetings",
      description: "Support for up to 1000 participants with gallery view"
    },
    {
      icon: Shield,
      title: "Secure & Private",
      description: "End-to-end encryption and advanced security features"
    },
    {
      icon: Clock,
      title: "Meeting Recording",
      description: "Record meetings and access them anytime"
    },
    {
      icon: MessageSquare,
      title: "Real-time Chat",
      description: "Integrated chat with file sharing and reactions"
    },
    {
      icon: Globe,
      title: "Global Accessibility",
      description: "Join from anywhere with our responsive design"
    }
  ];

  const testimonials = [
    {
      name: "Sarah Johnson",
      role: "CEO at TechCorp",
      content: "Meetify has transformed our remote meetings. The quality is exceptional!",
      rating: 5
    },
    {
      name: "Michael Chen", 
      role: "Product Manager",
      content: "Best video conferencing platform we've used. Simple and reliable.",
      rating: 5
    }
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <section className="relative overflow-hidden border-b border-white/5">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_90%_60%_at_50%_-10%,rgba(139,92,246,0.35),transparent)]" />
        <div className="pointer-events-none absolute bottom-0 right-0 h-96 w-96 rounded-full bg-cyan-500/20 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-4 pb-20 pt-24 sm:px-6 lg:px-8 lg:pb-28 lg:pt-28">
          <div className="mx-auto max-w-4xl text-center">
            <div className="mb-8 flex justify-center">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs font-medium uppercase tracking-widest text-cyan-200/90">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                Live rooms · zero cringe UI
              </div>
            </div>
            <div className="mb-8 flex justify-center">
              <div className="rounded-2xl bg-gradient-to-br from-violet-500 via-fuchsia-500 to-amber-400 p-[1px] shadow-2xl shadow-violet-500/30">
                <div className="rounded-2xl bg-slate-950 px-5 py-4">
                  <Video className="h-9 w-9 text-white" />
                </div>
              </div>
            </div>
            <h1 className="font-display text-5xl font-bold tracking-tight text-white md:text-7xl md:leading-[1.05]">
              Meetify
            </h1>
            <p className="mx-auto mt-4 max-w-2xl font-display text-2xl text-slate-300 md:text-3xl">
              Video calls with{' '}
              <span className="bg-gradient-to-r from-cyan-300 to-violet-300 bg-clip-text text-transparent">
                main-character energy
              </span>
              .
            </p>
            <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-slate-400">
              Drop-in rooms, glassy interfaces, and controls that feel tactile — built for teams who care how software feels.
            </p>

            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link to="/register">
                <Button className="!rounded-2xl px-8 py-4 text-base font-semibold shadow-lg shadow-violet-600/40">
                  Start for free
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link to="/login">
                <Button
                  variant="outline"
                  className="!rounded-2xl border-white/20 bg-white/5 px-8 py-4 text-base text-white hover:bg-white/10"
                >
                  Sign in
                </Button>
              </Link>
            </div>

            <div className="mt-12 flex flex-col flex-wrap items-center justify-center gap-4 text-sm text-slate-400 sm:flex-row sm:gap-8">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-emerald-400" />
                No credit card
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-emerald-400" />
                Encrypted transport
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-emerald-400" />
                Waiting rooms & passwords
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Join Section */}
      <section className="border-b border-white/5 bg-slate-900/40 py-16 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-xl text-center">
            <h2 className="font-display text-2xl font-semibold text-white md:text-3xl">Have a code?</h2>
            <p className="mt-3 text-slate-400">Sign in and you will land straight in the join flow.</p>
            <div className="mt-8">
              <Link to={`/login?redirect=${encodeURIComponent('/meetings/join')}`}>
                <Button className="!rounded-2xl px-8 py-3 font-semibold shadow-lg shadow-cyan-500/25">
                  Join a meeting
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="border-b border-white/5 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-16 text-center">
            <h2 className="font-display text-3xl font-bold text-white md:text-4xl">Built for modern teams</h2>
            <p className="mx-auto mt-3 max-w-2xl text-lg text-slate-400">
              Everything you expect from a meeting stack — wrapped in an interface people actually want to open.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {features.map((feature, index) => (
              <Card
                key={index}
                className="group border border-white/10 !bg-white/[0.03] p-8 text-left shadow-none backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-cyan-500/30 hover:shadow-xl hover:shadow-cyan-500/10"
              >
                <div className="mb-5 inline-flex rounded-2xl bg-gradient-to-br from-violet-500/20 to-cyan-500/20 p-4 ring-1 ring-white/10">
                  <feature.icon className="h-8 w-8 text-cyan-200" />
                </div>
                <h3 className="mb-2 text-lg font-semibold text-white">{feature.title}</h3>
                <p className="text-sm leading-relaxed text-slate-400">{feature.description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="border-b border-white/5 bg-slate-900/30 py-20 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-16 text-center">
            <h2 className="font-display text-3xl font-bold text-white md:text-4xl">People are talking</h2>
            <p className="mt-3 text-lg text-slate-400">Real quotes from teams who switched.</p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {testimonials.map((testimonial, index) => (
              <Card
                key={index}
                className="border border-white/10 !bg-white/[0.04] p-8 shadow-none backdrop-blur-md"
              >
                <div className="mb-4 flex">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="h-5 w-5 fill-amber-300 text-amber-300" />
                  ))}
                </div>
                <p className="mb-6 text-slate-200">&ldquo;{testimonial.content}&rdquo;</p>
                <div>
                  <p className="font-semibold text-white">{testimonial.name}</p>
                  <p className="text-sm text-slate-500">{testimonial.role}</p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative overflow-hidden py-24">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-violet-600 via-fuchsia-600 to-amber-500 opacity-90" />
        <div className="pointer-events-none absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%23ffffff\' fill-opacity=\'0.08\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')] opacity-40" />
        <div className="relative mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="font-display text-3xl font-bold text-white md:text-4xl">Ready when you are</h2>
          <p className="mt-4 text-lg text-white/85">
            Spin up a room in under a minute. Bring your people — we will handle the glow-up.
          </p>
          <div className="mt-10">
            <Link to="/register">
              <Button className="!rounded-2xl bg-slate-950 px-10 py-4 text-base font-semibold text-white shadow-xl hover:bg-slate-900">
                Get started free
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
