import { useEffect, useMemo, useState } from 'react';
import {
  CalendarDays,
  Coffee,
  Cookie,
  Moon,
  PencilLine,
  Plus,
  Sparkles,
  Trash2,
  UtensilsCrossed,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DAYS, MEALS, MEAL_META } from '../lib/store';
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

function MenuItemForm({ editing, onClose }) {
  const { actions, pushToast } = useApp();
  const [day, setDay] = useState(editing?.day || 'Monday');
  const [meal, setMeal] = useState(editing?.meal || 'Breakfast');
  const [name, setName] = useState(editing?.name || '');

  const isEdit = Boolean(editing?.id);

  const handleSubmit = (event) => {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      pushToast('Please enter a dish name', 'error');
      return;
    }
    if (isEdit) {
      actions.updateMenuItem(editing.id, { day, meal, name: trimmed });
      pushToast('Menu item updated live');
    } else {
      actions.addMenuItem({ day, meal, name: trimmed });
      pushToast('Menu item added live');
    }
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="menu-day">
            Day
          </label>
          <select
            id="menu-day"
            className="input"
            value={day}
            onChange={(event) => setDay(event.target.value)}
          >
            {DAYS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="menu-meal">
            Meal slot
          </label>
          <select
            id="menu-meal"
            className="input"
            value={meal}
            onChange={(event) => setMeal(event.target.value)}
          >
            {MEALS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div>
        <label className="label" htmlFor="menu-name">
          Dish name
        </label>
        <input
          id="menu-name"
          className="input"
          placeholder="e.g. Paneer Butter Masala"
          value={name}
          onChange={(event) => setName(event.target.value)}
          autoFocus
          required
        />
      </div>
      <div className="flex items-center justify-end gap-2 pt-1">
        <button type="button" className="btn-secondary" onClick={onClose}>
          Cancel
        </button>
        <button type="submit" className="btn-primary">
          {isEdit ? 'Save changes' : 'Add item'}
        </button>
      </div>
    </form>
  );
}

export default function MenuPage() {
  const { db, isAdmin, actions, pushToast } = useApp();
  const [view, setView] = useState('all');
  const [editing, setEditing] = useState(null);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 30000);
    return () => window.clearInterval(timer);
  }, []);

  const today = getTodayName(now);
  const currentMeal = getCurrentMealSlot(now);
  const visibleDays = view === 'today' ? [today] : DAYS;

  const menuByDayMeal = useMemo(() => {
    const map = {};
    DAYS.forEach((day) => {
      map[day] = {};
      MEALS.forEach((meal) => {
        map[day][meal] = db.menuItems.filter(
          (item) => item.day === day && item.meal === meal,
        );
      });
    });
    return map;
  }, [db.menuItems]);

  const handleDelete = (item) => {
    if (window.confirm(`Remove "${item.name}" from ${item.day} ${item.meal}?`)) {
      actions.deleteMenuItem(item.id);
      pushToast('Menu item removed live', 'info');
    }
  };

  const addFor = (day, meal) => setEditing({ day, meal, name: '' });
  const featuredDish = currentMeal ? menuByDayMeal[today]?.[currentMeal]?.[0] : null;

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
              ? 'Edit any dish and every open tab updates instantly.'
              : 'Today is highlighted along with the meal being served right now.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="chip bg-mist/50 text-royal ring-1 ring-mist">
            <Sparkles className="h-3.5 w-3.5" /> Today: {today}
          </span>
          {currentMeal ? (
            <span className="chip bg-white text-ink ring-1 ring-ink/10">
              <span className="h-1.5 w-1.5 rounded-full bg-azure" />
              Now serving: {currentMeal}
            </span>
          ) : (
            <span className="chip bg-white text-ink/50 ring-1 ring-ink/10">
              Kitchen closed — no active slot
            </span>
          )}
          <div className="flex rounded-full border border-ink/10 bg-white/80 p-1">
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

      <div className="relative mt-8 overflow-hidden rounded-[28px] border border-mist/60 bg-gradient-to-r from-mist/50 via-white to-sky/25 px-6 py-6 sm:px-8">
        <div className="pointer-events-none absolute -right-10 -top-16 h-56 w-56 rounded-full border-[30px] border-white/40" />
        <div className="pointer-events-none absolute bottom-0 left-1/3 h-24 w-24 rounded-full bg-sky/25 blur-2xl" />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="eyebrow">Fresh from the kitchen</p>
            <p className="display mt-2 text-2xl sm:text-3xl">
              {featuredDish
                ? featuredDish.name
                : currentMeal
                  ? `${currentMeal} is being served`
                  : 'A calm kitchen is a happy kitchen'}
            </p>
            <p className="mt-1 text-xs font-medium text-ink/50">
              {featuredDish
                ? `${featuredDish.day} · ${featuredDish.meal} · ${MEAL_META[featuredDish.meal]?.time || ''}`
                : 'Add dishes to see today’s highlight here.'}
            </p>
          </div>
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white/70 text-royal shadow-soft ring-1 ring-white">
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
              className={`shrink-0 rounded-full border px-4 py-2 text-xs font-bold transition ${
                isToday
                  ? 'border-royal bg-royal text-white shadow-lift'
                  : 'border-ink/10 bg-white/70 text-ink/60 hover:border-azure hover:text-royal'
              }`}
            >
              <span className="sm:hidden">{day.slice(0, 3)}</span>
              <span className="hidden sm:inline">{day}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-5 space-y-6">
        {visibleDays.map((day) => {
          const isToday = day === today;
          return (
            <section
              key={day}
              id={`day-${day}`}
              className={`card scroll-mt-32 overflow-hidden ${
                isToday ? 'ring-2 ring-sky/60' : ''
              }`}
            >
              <div
                className={`flex flex-wrap items-center justify-between gap-2 border-b border-ink/5 px-5 py-4 sm:px-7 ${
                  isToday ? 'bg-mist/25' : 'bg-white/40'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`flex h-10 w-10 items-center justify-center rounded-full text-xs font-extrabold ${
                      isToday
                        ? 'bg-royal text-white'
                        : 'bg-white text-ink/50 ring-1 ring-ink/10'
                    }`}
                  >
                    {day.slice(0, 2).toUpperCase()}
                  </span>
                  <h2 className="display text-2xl">{day}</h2>
                  {isToday && (
                    <span className="chip bg-white text-royal ring-1 ring-sky/50">
                      Today
                    </span>
                  )}
                </div>
                <p className="text-xs font-semibold text-ink/45">
                  {db.menuItems.filter((item) => item.day === day).length} dishes
                </p>
              </div>

              <div className="grid gap-4 p-5 sm:grid-cols-2 sm:p-7 xl:grid-cols-4">
                {MEALS.map((meal) => {
                  const Icon = MEAL_ICONS[meal];
                  const items = menuByDayMeal[day][meal];
                  const isNow = isToday && currentMeal === meal;
                  return (
                    <div
                      key={meal}
                      className={`surface p-4 transition ${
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
                        {items.length === 0 && (
                          <li className="rounded-2xl border border-dashed border-mauve/40 px-3 py-3 text-xs text-ink/40">
                            No dishes added yet.
                          </li>
                        )}
                        {items.map((item) => (
                          <li
                            key={item.id}
                            className="group flex items-center justify-between gap-2 rounded-2xl bg-paper/80 px-3.5 py-2.5"
                          >
                            <span className="text-sm font-medium text-ink/75">
                              {item.name}
                            </span>
                            {isAdmin && (
                              <span className="flex shrink-0 items-center gap-0.5">
                                <button
                                  type="button"
                                  onClick={() => setEditing(item)}
                                  className="rounded-lg p-1.5 text-ink/35 transition hover:bg-mist/50 hover:text-royal"
                                  title={`Edit ${item.name}`}
                                >
                                  <PencilLine className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDelete(item)}
                                  className="rounded-lg p-1.5 text-ink/35 transition hover:bg-coral/10 hover:text-coral"
                                  title={`Delete ${item.name}`}
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </span>
                            )}
                          </li>
                        ))}
                      </ul>

                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() => addFor(day, meal)}
                          className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-2xl border border-dashed border-mauve/50 py-2 text-xs font-bold text-royal transition hover:border-azure hover:bg-mist/25"
                        >
                          <Plus className="h-3.5 w-3.5" /> Add dish
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={editing?.id ? 'Edit menu item' : 'Add menu item'}
        subtitle="Changes sync live to every open tab."
      >
        {editing && (
          <MenuItemForm
            key={editing.id || `${editing.day}-${editing.meal}`}
            editing={editing}
            onClose={() => setEditing(null)}
          />
        )}
      </Modal>
    </div>
  );
}
