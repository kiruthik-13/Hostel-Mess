import { useState } from 'react';
import {
  ArrowRight,
  Eye,
  EyeOff,
  GraduationCap,
  LockKeyhole,
  Mail,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  UtensilsCrossed,
  UserRound,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

const DEMO_ACCOUNTS = [
  {
    role: 'student',
    label: 'Student',
    email: 'student@hostel.com',
    password: 'student123',
    icon: GraduationCap,
    accent: 'bg-mist/40 text-royal',
  },
  {
    role: 'admin',
    label: 'Admin',
    email: 'admin@hostel.com',
    password: 'admin123',
    icon: ShieldCheck,
    accent: 'bg-azure/20 text-royal',
  },
];

export default function Login() {
  const { login, register, demoLogin, pushToast, theme, toggleTheme } = useApp();
  const [mode, setMode] = useState('login');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirm: '',
  });

  const setField = (key) => (event) =>
    setForm((current) => ({ ...current, [key]: event.target.value }));

  const switchMode = (next) => {
    setMode(next);
    setForm({ name: '', email: '', password: '', confirm: '' });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (mode === 'register' && form.password !== form.confirm) {
      pushToast('Passwords do not match', 'error');
      return;
    }
    setSubmitting(true);
    try {
      if (mode === 'register') {
        await register(form);
      } else {
        await login(form.email, form.password);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid w-full max-w-6xl animate-zoom-in overflow-hidden rounded-[36px] border border-ink/10 bg-white shadow-lift dark:bg-[#181b24] lg:grid-cols-[1.05fr_0.95fr]">
        <div className="relative hidden min-h-[680px] flex-col justify-between overflow-hidden bg-gradient-to-br from-royal via-brand-700 to-[#2a0f14] p-12 text-white lg:flex">
          <div className="pointer-events-none absolute -right-28 -top-28 h-96 w-96 animate-float-slow rounded-full border-[40px] border-mist/15" />
          <div className="pointer-events-none absolute -bottom-40 -left-24 h-96 w-96 animate-float rounded-full bg-mist/10" />
          <div className="pointer-events-none absolute right-16 top-1/3 h-24 w-24 animate-float-slow rounded-full bg-sky/20 blur-2xl" />

          <div className="relative animate-fade-up">
            <div className="mb-14 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/25">
                <UtensilsCrossed className="h-6 w-6" />
              </div>
              <div>
                <p className="display text-xl font-semibold">Hostel Mess</p>
                <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-mist">
                  Feedback &amp; menu portal
                </p>
              </div>
            </div>

            <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-mist">
              A better table, every day
            </p>
            <h1 className="display mt-5 max-w-lg text-5xl leading-[1.08]">
              Good food, better conversations.
            </h1>
            <p className="mt-6 max-w-md text-sm leading-7 text-white/70">
              Explore the live weekly menu, share what you think, and watch the mess
              team respond in real time.
            </p>

            <div className="mt-12 grid max-w-md grid-cols-2 gap-3">
              {[
                { value: '7', label: 'Days of menu' },
                { value: '4', label: 'Meal slots' },
                { value: 'Live', label: 'Cross-tab sync' },
                { value: '5★', label: 'Easy ratings' },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-3xl border border-white/15 bg-white/10 p-5 backdrop-blur-sm"
                >
                  <p className="display text-3xl">{stat.value}</p>
                  <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.16em] text-mist">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <p className="relative flex items-center gap-2 text-xs text-white/60">
            <Sparkles className="h-4 w-4 text-mist" /> Made for hostel life, simplified.
          </p>
        </div>

        <div className="bg-white p-6 dark:bg-[#181b24] sm:p-10 lg:p-12">
          <div className="mx-auto max-w-md">
            <div className="mb-8 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 lg:hidden">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-royal text-white shadow-lift">
                  <UtensilsCrossed className="h-5 w-5" />
                </div>
                <div>
                  <p className="display text-lg font-semibold">Hostel Mess</p>
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-ink/40">
                    Feedback &amp; menu portal
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={toggleTheme}
                className="ml-auto flex h-10 w-10 items-center justify-center rounded-full border border-ink/10 bg-white/70 text-ink shadow-sm transition hover:bg-mist/30 dark:bg-white/5 dark:hover:bg-white/10"
                title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              >
                {theme === 'dark' ? (
                  <Sun className="h-4 w-4" />
                ) : (
                  <Moon className="h-4 w-4" />
                )}
              </button>
            </div>

            <p className="eyebrow">Welcome</p>
            <h2 className="display mt-2 text-3xl sm:text-4xl">
              {mode === 'login' ? 'Welcome back' : 'Join the table'}
            </h2>
            <p className="mt-2 text-sm leading-6 text-ink/55">
              {mode === 'login'
                ? 'Sign in to view the menu and share your feedback.'
                : 'Register as a student in a few seconds.'}
            </p>

            <div className="mt-8">
              <p className="label">Quick demo access</p>
              <div className="grid grid-cols-2 gap-3">
                {DEMO_ACCOUNTS.map((account) => {
                  const Icon = account.icon;
                  return (
                    <button
                      key={account.role}
                      type="button"
                      onClick={() => demoLogin(account.role)}
                      disabled={submitting}
                      className="group flex flex-col items-start gap-3 rounded-3xl border border-ink/10 bg-white p-4 text-left transition hover:-translate-y-0.5 hover:border-sky hover:shadow-soft disabled:cursor-not-allowed disabled:opacity-60 dark:bg-white/5"
                    >
                      <span
                        className={`flex h-9 w-9 items-center justify-center rounded-xl ${account.accent}`}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="text-sm font-bold text-ink">{account.label}</span>
                      <span className="text-[11px] leading-tight text-ink/45">
                        {account.email}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="my-7 flex items-center gap-3">
              <span className="h-px flex-1 bg-ink/10" />
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-mauve">
                or sign in manually
              </span>
              <span className="h-px flex-1 bg-ink/10" />
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'register' && (
                <div>
                  <label className="label" htmlFor="name">
                    Full name
                  </label>
                  <div className="relative">
                    <UserRound className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-mauve" />
                    <input
                      id="name"
                      className="input pl-11"
                      placeholder="Your name"
                      value={form.name}
                      onChange={setField('name')}
                      required
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="label" htmlFor="email">
                  Email address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-mauve" />
                  <input
                    id="email"
                    type="email"
                    className="input pl-11"
                    placeholder="you@hostel.com"
                    value={form.email}
                    onChange={setField('email')}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="label" htmlFor="password">
                  Password
                </label>
                <div className="relative">
                  <LockKeyhole className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-mauve" />
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    className="input px-11"
                    placeholder="••••••••"
                    value={form.password}
                    onChange={setField('password')}
                    required
                    minLength={6}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-mauve hover:text-ink"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              {mode === 'register' && (
                <div>
                  <label className="label" htmlFor="confirm">
                    Confirm password
                  </label>
                  <div className="relative">
                    <LockKeyhole className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-mauve" />
                    <input
                      id="confirm"
                      type={showPassword ? 'text' : 'password'}
                      className="input pl-11"
                      placeholder="••••••••"
                      value={form.confirm}
                      onChange={setField('confirm')}
                      required
                      minLength={6}
                    />
                  </div>
                  {form.confirm && form.password !== form.confirm && (
                    <p className="mt-2 text-xs font-semibold text-coral">
                      Passwords do not match.
                    </p>
                  )}
                </div>
              )}

              <button
                type="submit"
                className="btn-primary w-full py-3.5"
                disabled={submitting}
              >
                {submitting
                  ? mode === 'login'
                    ? 'Signing in…'
                    : 'Creating account…'
                  : mode === 'login'
                    ? 'Sign in'
                    : 'Create account'}
                {!submitting && <ArrowRight className="h-4 w-4" />}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-ink/50">
              {mode === 'login'
                ? 'New to the hostel?'
                : 'Already have an account?'}{' '}
              <button
                type="button"
                onClick={() => switchMode(mode === 'login' ? 'register' : 'login')}
                className="font-bold text-royal transition hover:text-ink hover:underline"
              >
                {mode === 'login' ? 'Register as a student' : 'Back to sign in'}
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
