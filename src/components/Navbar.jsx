import {
  BarChart3,
  CalendarDays,
  LogOut,
  MessageSquareText,
  Moon,
  RotateCcw,
  Sun,
  UtensilsCrossed,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

const NAV_ITEMS = [
  { key: 'menu', label: 'Menu', icon: CalendarDays, description: 'Weekly schedule' },
  { key: 'feedback', label: 'Feedback', icon: MessageSquareText, description: 'Student reviews' },
  { key: 'analytics', label: 'Analytics', icon: BarChart3, description: 'Ratings overview' },
];

export default function Navbar() {
  const {
    activePage,
    setActivePage,
    currentUser,
    isAdmin,
    logout,
    resetDemo,
    theme,
    toggleTheme,
  } = useApp();

  const handleReset = () => {
    if (window.confirm('Reset the weekly menu to defaults and clear all feedback?')) {
      resetDemo();
    }
  };

  const initials = (currentUser?.name || 'U')
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-ink/10 bg-white dark:bg-[#141922] lg:flex">
        <div className="flex h-16 items-center gap-3 border-b border-ink/10 px-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#1e3452] text-white dark:bg-[#3d6a9a]">
            <UtensilsCrossed className="h-4.5 w-4.5" />
          </div>
          <div className="leading-tight">
            <p className="text-sm font-semibold text-ink">Hostel Mess</p>
            <p className="text-[11px] text-ink/45">Portal</p>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4">
          <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink/40">
            Workspace
          </p>
          <div className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activePage === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setActivePage(item.key)}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors ${
                    active
                      ? 'bg-[#1e3452]/[0.07] text-[#1e3452] dark:bg-white/10 dark:text-white'
                      : 'text-ink/65 hover:bg-mist/50 hover:text-ink'
                  }`}
                >
                  <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-[#1e3452] dark:text-sky' : 'text-ink/45'}`} />
                  <span className="font-medium">{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>

        <div className="border-t border-ink/10 px-4 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-mist text-xs font-semibold text-ink/70 dark:bg-white/10">
              {initials}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-ink">{currentUser?.name}</p>
              <p className="truncate text-[11px] capitalize text-ink/45">{currentUser?.role}</p>
            </div>
          </div>
        </div>
      </aside>

      <header className="sticky top-0 z-30 border-b border-ink/10 bg-white/95 backdrop-blur dark:bg-[#141922]/95 lg:pl-64">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 lg:hidden">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1e3452] text-white dark:bg-[#3d6a9a]">
              <UtensilsCrossed className="h-4 w-4" />
            </div>
            <span className="text-sm font-semibold text-ink">Hostel Mess</span>
          </div>

          <div className="hidden lg:block">
            <p className="text-sm font-medium text-ink">
              {NAV_ITEMS.find((i) => i.key === activePage)?.label || 'Menu'}
            </p>
          </div>

          <div className="ml-auto flex items-center gap-1 sm:gap-2">
            {isAdmin && (
              <button
                type="button"
                onClick={handleReset}
                className="btn-ghost h-9 px-2.5 text-xs sm:px-3"
                title="Reset menu and clear feedback"
              >
                <RotateCcw className="h-4 w-4" />
                <span className="hidden sm:inline">Reset data</span>
              </button>
            )}

            <button
              type="button"
              onClick={toggleTheme}
              className="btn-ghost h-9 w-9 px-0"
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <div className="mx-1 hidden h-5 w-px bg-ink/10 sm:block" />

            <div className="hidden items-center gap-2 sm:flex">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-mist text-[11px] font-semibold text-ink/70 dark:bg-white/10">
                {initials}
              </span>
              <span className="hidden text-sm text-ink/70 md:inline">{currentUser?.name}</span>
            </div>

            <button
              type="button"
              onClick={logout}
              className="btn-ghost h-9 px-2.5 text-xs text-ink/60 sm:px-3"
              title="Sign out"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </div>

        <nav className="border-t border-ink/10 px-2 py-1.5 lg:hidden">
          <div className="mx-auto grid max-w-6xl grid-cols-3 gap-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activePage === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setActivePage(item.key)}
                  className={`flex items-center justify-center gap-2 rounded-md px-2 py-2 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-[#1e3452]/[0.07] text-[#1e3452] dark:bg-white/10 dark:text-white'
                      : 'text-ink/55 hover:bg-mist/40'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      </header>
    </>
  );
}
