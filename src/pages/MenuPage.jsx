import { useEffect, useMemo, useState } from 'react';
import {
  CalendarDays,
  Coffee,
  Cookie,
  Loader2,
  Moon,
  PencilLine,
  Sparkles,
  UtensilsCrossed,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DAYS, MEALS, MEAL_FIELDS, MEAL_META } from '../lib/store';
import { getCurrentMealSlot, getTodayName } from '../lib/metrics';
import Modal from '../components/Modal';

const MEAL_ICONS = {
  Breakfast: Coffee,
  Lunch: UtensilsCrossed,
  Snacks: Cookie,
  Dinner: Moon,
};

const MEAL_STYLES = {
  Breakfast: 'from-amber-300 to-orange-400',
  Lunch: 'from-azure to-royal',
  Snacks: 'from-mauve to-coral',
  Dinner: 'from-sky to-azure',
};

function parseList(value) {
  return value
    .split(/[,\n]/)
    .map((entry) => entry.trim())
    .filter(Boolean);
}

function MenuDayForm({ day, menu, onClose }) {
  const { actions, pushToast } = useApp();
  const [values, setValues] = useState(() => ({
    breakfast: (menu?.breakfast || []).join(', '),
    lunch: (menu?.lunch || []).join(', '),
    snacks: (menu?.snacks || []).join(', '),
    dinner: (menu?.dinner || []).join(', '),
  }));
  const [saving, setSaving] = useState(false);

  const setField = (meal) => (event) =>
    setValues((current) => ({ ...current, [meal]: event.target.value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      await actions.saveMenu(day, {
        breakfast: parseList(values.breakfast),
        lunch: parseList(values.lunch),
        snacks: parseList(values.snacks),
        dinner: parseList(values.dinner),
      });
      pushToast(`${day} menu saved live`);
      onClose();
    } catch (error) {
      console.error('Failed to save menu:', error);
      pushToast('Could not save the menu. Check your Firestore rules.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <p className="rounded-2xl border border-mist/60 bg-mist/20 px-4 py-3 text-xs text-ink/55">
        Separate dishes with commas or new lines. Changes sync to every open tab.
      </p>
      {MEALS.map((meal) => (
        <div key={meal}>
          <label className="label" htmlFor={`menu-${meal}`}>
            {meal}
          </label>
          <textarea
            id={`menu-${meal}`}
            className="input min-h-[64px] resize-y"
            placeholder={MEAL_META[meal].time}
            value={values[MEAL_FIELDS[meal]]}
            onChange={setField(MEAL_FIELDS[meal])}
          />
        </div>
      ))}
      <div className="flex items-center justify-end gap-2 pt-1">
        <button type="button" className="btn-secondary" onClick={onClose}>
          Cancel
        </button>
        <button type="submit" className="btn-primary" disabled={saving}>
          {saving ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> Saving…
            </>
          ) : (
            'Save menu'
          )}
        </button>
      </div>
    </form>
  );
}

export default function MenuPage() {
  const { db, isAdmin } = useApp();
  const [view, setView] = useState('all');
  const [editingDay, setEditingDay] = useState(null);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 30000);
    return () => window.clearInterval(timer);
  }, []);

  const today = getTodayName(now);
  const currentMeal = getCurrentMealSlot(now);
  const visibleDays = view === 'today' ? [today] : DAYS;

  const menuByDay = useMemo(() => {
    const map = {};
    (db.menus || []).forEach((menu) => {
      map[menu.day] = menu;
    });
    return map;
  }, [db.menus]);

  const dishesFor = (day, meal) => menuByDay[day]?.[MEAL_FIELDS[meal]] || [];

  const dishCountFor = (day) =>
    MEALS.reduce((sum, meal) => sum + dishesFor(day, meal).length, 0);

  const featuredDish = currentMeal
    ? dishesFor(today, currentMeal)[0]
    : null;

  return (
    <div className="mx-auto max-w-7xl animate-fade-in px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="eyebrow flex items-center gap-2">
            <CalendarDays className="h-3.5 w-3.5" /> Weekly rhythm
          </p>
          <h1 className="display mt-3 text-4xl sm:text-5xl">
            The menu, at a glance.
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-ink/55">
            {isAdmin
              ? 'Edit any day’s menu and every open tab updates instantly.'
              : 'Today is highlighted along with the meal being served right now.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="chip bg-mist/50 text-royal ring-1 ring-mist">
            <Sparkles className="h-3.5 w-3.5" /> Today: {today}
          </span>
          {currentMeal ? (
            <span className="chip bg-white text-ink ring-1 ring-ink/10 dark:bg-white/5">
              <span className="h-1.5 w-1.5 rounded-full bg-azure" />
              Now serving: {currentMeal}
            </span>
          ) : (
            <span className="chip bg-white text-ink/50 ring-1 ring-ink/10 dark:bg-white/5">
              Kitchen closed — no active slot
            </span>
          )}
          <div className="flex rounded-full border border-ink/10 bg-white/80 p-1 dark:bg-white/5">
            {[
              { key: 'all', label: 'All week' },
              { key: 'today', label: 'Today' },
            ].map((option) => (
              <button
                key={option.key}
                type="button"
                onClick={() => setView(option.key)}
                className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                  view === option.key
                    ? 'bg-royal text-white shadow-sm'
                    : 'text-ink/50 hover:text-ink'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="relative mt-8 overflow-hidden rounded-[28px] border border-mist/60 bg-gradient-to-r from-mist/50 via-white to-sky/25 px-6 py-6 dark:from-royal/20 dark:via-[#181b24] dark:to-sky/10 sm:px-8">
        <div className="pointer-events-none absolute -right-10 -top-16 h-56 w-56 animate-float-slow rounded-full border-[30px] border-white/40" />
        <div className="pointer-events-none absolute bottom-0 left-1/3 h-24 w-24 animate-float rounded-full bg-sky/25 blur-2xl" />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="eyebrow">Fresh from the kitchen</p>
            <p className="display mt-2 text-2xl sm:text-3xl">
              {featuredDish
                ? featuredDish
                : currentMeal
                  ? `${currentMeal} is being served`
                  : 'A calm kitchen is a happy kitchen'}
            </p>
            <p className="mt-1 text-xs font-medium text-ink/50">
              {featuredDish
                ? `${today} · ${currentMeal} · ${MEAL_META[currentMeal]?.time || ''}`
                : 'Add dishes to see today’s highlight here.'}
            </p>
          </div>
          <span className="flex h-16 w-16 animate-float items-center justify-center rounded-full bg-white/70 text-royal shadow-soft ring-1 ring-white dark:bg-white/10 dark:ring-white/15">
            <UtensilsCrossed className="h-7 w-7" />
          </span>
        </div>
      </div>

      <div className="mt-6 flex gap-2 overflow-x-auto pb-2">
        {DAYS.map((day) => {
          const isToday = day === today;
          return (
            <button
              key={day}
              type="button"
              onClick={() => {
                setView('all');
                window.setTimeout(() => {
                  document
                    .getElementById(`day-${day}`)
                    ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }, 0);
              }}
              className={`shrink-0 rounded-full border px-4 py-2 text-xs font-bold transition active:scale-95 ${
                isToday
                  ? 'border-royal bg-royal text-white shadow-lift'
                  : 'border-ink/10 bg-white/70 text-ink/60 hover:border-azure hover:text-royal dark:bg-white/5'
              }`}
            >
              <span className="sm:hidden">{day.slice(0, 3)}</span>
              <span className="hidden sm:inline">{day}</span>
            </button>
          );
        })}
      </div>

      {db.menusLoading ? (
        <div className="card mt-5 flex flex-col items-center gap-3 px-6 py-20 text-center">
          <Loader2 className="h-8 w-8 animate-spin text-royal" />
          <p className="display text-xl">Loading the menu…</p>
          <p className="text-sm text-ink/50">Fetching live data from Firestore.</p>
        </div>
      ) : (
        <div className="mt-5 space-y-6">
          {visibleDays.map((day, dayIndex) => {
            const isToday = day === today;
            const menu = menuByDay[day];
            return (
              <section
                key={day}
                id={`day-${day}`}
                style={{ animationDelay: `${dayIndex * 70}ms` }}
                className={`card animate-fade-up scroll-mt-32 overflow-hidden ${
                  isToday ? 'ring-2 ring-sky/60' : ''
                }`}
              >
                <div
                  className={`flex flex-wrap items-center justify-between gap-2 border-b border-ink/5 px-5 py-4 sm:px-7 ${
                    isToday ? 'bg-mist/25' : 'bg-white/40 dark:bg-white/5'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`flex h-10 w-10 items-center justify-center rounded-full text-xs font-extrabold ${
                        isToday
                          ? 'bg-royal text-white'
                          : 'bg-white text-ink/50 ring-1 ring-ink/10 dark:bg-white/10'
                      }`}
                    >
                      {day.slice(0, 2).toUpperCase()}
                    </span>
                    <h2 className="display text-2xl">{day}</h2>
                    {isToday && (
                      <span className="chip bg-white text-royal ring-1 ring-sky/50 dark:bg-white/10">
                        Today
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    <p className="text-xs font-semibold text-ink/45">
                      {dishCountFor(day)} dishes
                    </p>
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => setEditingDay(day)}
                        className="flex items-center gap-1.5 rounded-full border border-ink/10 bg-white px-3 py-1.5 text-xs font-bold text-royal transition hover:border-azure hover:bg-mist/25 dark:bg-white/5"
                      >
                        <PencilLine className="h-3.5 w-3.5" /> Edit menu
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid gap-4 p-5 sm:grid-cols-2 sm:p-7 xl:grid-cols-4">
                  {MEALS.map((meal) => {
                    const Icon = MEAL_ICONS[meal];
                    const dishes = dishesFor(day, meal);
                    const isNow = isToday && currentMeal === meal;
                    return (
                      <div
                        key={meal}
                        className={`surface p-4 transition duration-300 hover:-translate-y-0.5 hover:shadow-soft ${
                          isNow
                            ? 'border-azure/40 bg-mist/20 shadow-soft'
                            : 'hover:border-sky/60'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-3">
                            <span
                              className={`flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-sm ${MEAL_STYLES[meal]}`}
                            >
                              <Icon className="h-5 w-5" />
                            </span>
                            <div className="leading-tight">
                              <p className="display text-lg font-semibold text-ink">
                                {meal}
                              </p>
                              <p className="text-[10px] font-bold uppercase tracking-wider text-ink/40">
                                {MEAL_META[meal].time}
                              </p>
                            </div>
                          </div>
                          {isNow && (
                            <span className="chip shrink-0 bg-royal text-white">
                              Live
                            </span>
                          )}
                        </div>

                        <ul className="mt-4 space-y-2">
                          {dishes.length === 0 && (
                            <li className="rounded-2xl border border-dashed border-mauve/40 px-3 py-3 text-xs text-ink/40">
                              No dishes added yet.
                            </li>
                          )}
                          {dishes.map((dish, index) => (
                            <li
                              key={`${dish}-${index}`}
                              className="rounded-2xl bg-paper/80 px-3.5 py-2.5 text-sm font-medium text-ink/75 transition-colors hover:bg-mist/30"
                            >
                              {dish}
                            </li>
                          ))}
                        </ul>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}

      <Modal
        open={Boolean(editingDay)}
        onClose={() => setEditingDay(null)}
        title={editingDay ? `Edit ${editingDay}` : 'Edit menu'}
        subtitle="Changes sync live to every open tab."
        size="lg"
      >
        {editingDay && (
          <MenuDayForm
            key={editingDay}
            day={editingDay}
            menu={menuByDay[editingDay]}
            onClose={() => setEditingDay(null)}
          />
        )}
      </Modal>
    </div>
  );
}
