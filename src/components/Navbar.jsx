import {
  BarChart3,
  CalendarDays,
  LogOut,
  MessageSquareText,
  Moon,
  RotateCcw,
  ShieldCheck,
  Sun,
  UtensilsCrossed,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

const NAV_ITEMS = [
  { key: 'menu', label: 'Menu Board', icon: CalendarDays },
  { key: 'feedback', label: 'Feedback', icon: MessageSquareText },
  { key: 'analytics', label: 'Analytics', icon: BarChart3 },
];

export default function Navbar() {
  const {
    activePage,
    setActivePage,
    currentUser,
    isAdmin,
    logout,
    resetDemo,
    liveConnected,
    channelName,
    theme,
    toggleTheme,
  } = useApp();

  const handleReset = () => {
    if (
      window.confirm(
        'Reset the weekly menu to defaults and clear all feedback?',
      )
    ) {
      resetDemo();
    }
  };

  const initials = (currentUser?.name || 'Guest')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="sticky top-0 z-40 border-b border-ink/10 bg-paper/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <div className="group flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-[15px] bg-royal text-white shadow-lift ring-4 ring-mist/35 transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105">
            <UtensilsCrossed className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <p className="display text-lg font-semibold sm:text-xl">Hostel Mess</p>
            <p className="hidden text-[10px] font-bold uppercase tracking-[0.2em] text-ink/40 sm:block">
              Menu &amp; feedback studio
            </p>
          </div>
        </div>

        <nav className="hidden items-center gap-1 rounded-full border border-ink/10 bg-white/70 p-1.5 dark:bg-white/5 md:flex">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activePage === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setActivePage(item.key)}
                className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition active:scale-95 ${
                  active
                    ? 'bg-royal text-white shadow-lift'
                    : 'text-ink/55 hover:bg-mist/25 hover:text-ink'
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <span
            className="hidden items-center gap-2 rounded-full bg-mist/45 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.18em] text-royal ring-1 ring-mist sm:inline-flex"
            title={
              liveConnected
                ? `Syncing live via ${channelName}`
                : 'Live sync unavailable in this browser'
            }
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-azure opacity-70" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-royal" />
            </span>
            Live
          </span>

          <button
            type="button"
            onClick={toggleTheme}
            className="btn-ghost h-10 w-10 px-0 transition-transform hover:rotate-12"
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="btn-ghost group h-10 w-10 px-0"
            title="Reset demo data"
          >
            <RotateCcw className="h-4 w-4 transition-transform duration-500 group-hover:-rotate-180" />
            <span className="sr-only">Reset Demo Data</span>
          </button>

          <div className="flex items-center gap-2 rounded-full border border-ink/10 bg-white/80 py-1 pl-1 pr-1.5 shadow-sm dark:bg-white/5">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-mist/50 text-xs font-extrabold text-royal">
              {initials}
            </span>
            <div className="hidden leading-tight sm:block">
              <p className="max-w-[9rem] truncate text-xs font-bold text-ink">
                {currentUser?.name}
              </p>
              <p className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-ink/40">
                {isAdmin && <ShieldCheck className="h-3 w-3 text-royal" />}
                {currentUser?.role}
              </p>
            </div>
            <button
              type="button"
              onClick={logout}
              className="rounded-full p-1.5 text-ink/40 transition hover:bg-coral/10 hover:text-coral"
              title="Sign out"
              aria-label="Sign out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <nav className="grid grid-cols-3 gap-1 border-t border-ink/5 bg-white/50 px-2 py-1.5 dark:bg-white/5 md:hidden">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activePage === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setActivePage(item.key)}
              className={`flex flex-col items-center gap-1 rounded-2xl py-2 text-[11px] font-bold transition active:scale-95 ${
                active ? 'bg-mist/40 text-royal' : 'text-ink/50'
              }`}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
