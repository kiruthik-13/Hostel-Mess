import { useState } from 'react';
import {
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  Moon,
  Sun,
  UtensilsCrossed,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

const DEMO_ACCOUNTS = [
  {
    role: 'student',
    label: 'Student account',
    email: 'student@hostel.com',
    password: 'student123',
  },
  {
    role: 'admin',
    label: 'Admin account',
    email: 'admin@hostel.com',
    password: 'admin123',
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
    <div className="min-h-screen bg-paper px-4 py-6 sm:px-6">
      <div className="mx-auto flex min-h-[calc(100vh-3rem)] w-full max-w-6xl items-center">
        <div className="grid w-full overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-soft dark:bg-[#141922] lg:grid-cols-[1.05fr_0.95fr]">
          <div className="relative hidden border-r border-ink/10 bg-[#f4f6f9] p-10 dark:bg-[#111720] lg:flex lg:flex-col">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#1e3452] text-white dark:bg-[#3d6a9a]">
                <UtensilsCrossed className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-ink">Hostel Mess Portal</p>
                <p className="text-xs text-ink/45">Menu, feedback, and ratings</p>
              </div>
            </div>

            <div className="my-auto max-w-lg py-12">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink/45">
                For residents and mess staff
              </p>
              <h1 className="mt-4 text-4xl font-semibold leading-tight tracking-tight text-ink">
                Keep the mess menu clear and feedback easy to act on.
              </h1>
              <p className="mt-5 max-w-md text-base leading-7 text-ink/60">
                Students can check what is being served and share meal feedback. Admins can
                update the weekly menu and review ratings from one place.
              </p>

              <div className="mt-10 grid max-w-md gap-4 border-t border-ink/10 pt-8 sm:grid-cols-2">
                <div>
                  <p className="text-sm font-semibold text-ink">Weekly menu</p>
                  <p className="mt-1 text-sm leading-6 text-ink/55">
                    Breakfast, lunch, snacks, and dinner for every day.
                  </p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-ink">Live feedback</p>
                  <p className="mt-1 text-sm leading-6 text-ink/55">
                    New ratings and comments appear without refreshing.
                  </p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-ink">Simple admin tools</p>
                  <p className="mt-1 text-sm leading-6 text-ink/55">
                    Edit menus and manage feedback when needed.
                  </p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-ink">Clear overview</p>
                  <p className="mt-1 text-sm leading-6 text-ink/55">
                    See which meals are doing well and where to improve.
                  </p>
                </div>
              </div>
            </div>

            <p className="text-xs text-ink/40">Built for day-to-day hostel operations.</p>
          </div>

          <div className="p-6 sm:p-10 lg:p-12">
            <div className="mx-auto max-w-md">
              <div className="mb-8 flex items-start justify-between gap-4">
                <div className="flex items-center gap-3 lg:hidden">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#1e3452] text-white dark:bg-[#3d6a9a]">
                    <UtensilsCrossed className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-ink">Hostel Mess Portal</p>
                    <p className="text-xs text-ink/45">Menu & feedback</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="ml-auto inline-flex h-9 w-9 items-center justify-center rounded-md border border-ink/10 text-ink/60 transition-colors hover:bg-mist/50 hover:text-ink"
                  title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                  aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                >
                  {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                </button>
              </div>

              <p className="text-sm font-medium text-ink/55">
                {mode === 'login' ? 'Sign in' : 'Create account'}
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
                {mode === 'login' ? 'Welcome back' : 'Register as a student'}
              </h2>
              <p className="mt-2 text-sm leading-6 text-ink/55">
                {mode === 'login'
                  ? 'Use your account to view the menu and manage feedback.'
                  : 'Create a student account to rate meals and leave comments.'}
              </p>

              <form onSubmit={handleSubmit} className="mt-8 space-y-4">
                {mode === 'register' && (
                  <div>
                    <label className="label" htmlFor="name">
                      Full name
                    </label>
                    <input
                      id="name"
                      className="input"
                      placeholder="Your name"
                      value={form.name}
                      onChange={setField('name')}
                      required
                    />
                  </div>
                )}

                <div>
                  <label className="label" htmlFor="email">
                    Email address
                  </label>
                  <input
                    id="email"
                    type="email"
                    className="input"
                    placeholder="you@hostel.com"
                    value={form.email}
                    onChange={setField('email')}
                    required
                  />
                </div>

                <div>
                  <label className="label" htmlFor="password">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      className="input pr-10"
                      placeholder="Enter your password"
                      value={form.password}
                      onChange={setField('password')}
                      required
                      minLength={6}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((value) => !value)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1.5 text-ink/40 hover:bg-mist/50 hover:text-ink"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {mode === 'register' && (
                  <div>
                    <label className="label" htmlFor="confirm">
                      Confirm password
                    </label>
                    <input
                      id="confirm"
                      type={showPassword ? 'text' : 'password'}
                      className="input"
                      placeholder="Re-enter your password"
                      value={form.confirm}
                      onChange={setField('confirm')}
                      required
                      minLength={6}
                    />
                    {form.confirm && form.password !== form.confirm && (
                      <p className="mt-2 text-xs text-coral">Passwords do not match.</p>
                    )}
                  </div>
                )}

                <button type="submit" className="btn-primary mt-2 w-full py-2.5" disabled={submitting}>
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      {mode === 'login' ? 'Signing in...' : 'Creating account...'}
                    </>
                  ) : (
                    <>
                      {mode === 'login' ? 'Sign in' : 'Create account'}
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </form>

              <p className="mt-5 text-sm text-ink/55">
                {mode === 'login' ? "Don't have an account?" : 'Already have an account?'}{' '}
                <button
                  type="button"
                  onClick={() => switchMode(mode === 'login' ? 'register' : 'login')}
                  className="font-medium text-[#1e3452] underline decoration-ink/20 underline-offset-4 hover:decoration-ink/50 dark:text-sky"
                >
                  {mode === 'login' ? 'Register' : 'Sign in'}
                </button>
              </p>

              <div className="mt-8 border-t border-ink/10 pt-6">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink/40">
                  Demo access
                </p>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {DEMO_ACCOUNTS.map((account) => (
                    <button
                      key={account.role}
                      type="button"
                      onClick={() => demoLogin(account.role)}
                      disabled={submitting}
                      className="rounded-lg border border-ink/10 bg-paper/50 px-4 py-3 text-left transition-colors hover:border-ink/20 hover:bg-mist/30 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <p className="text-sm font-medium text-ink">{account.label}</p>
                      <p className="mt-1 text-xs text-ink/45">{account.email}</p>
                    </button>
                  ))}
                </div>
                <p className="mt-3 text-xs text-ink/40">
                  Demo accounts are for quick review. You can also use your own credentials.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
