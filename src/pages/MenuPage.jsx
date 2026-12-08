import { useEffect, useMemo, useState } from 'react';
import {
  CalendarDays,
  Coffee,
  Cookie,
  Loader2,
  Moon,
  PencilLine,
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
      pushToast(`${day} menu updated`);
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
      <p className="text-sm leading-6 text-ink/55">
        Separate items with commas or new lines. Changes are saved to Firestore and appear for everyone.
      </p>
      {MEALS.map((meal) => (
        <div key={meal}>
          <label className="label" htmlFor={`menu-${meal}`}>
            {meal} <span className="font-normal text-ink/40">({MEAL_META[meal].time})</span>
          </label>
          <textarea
            id={`menu-${meal}`}
            className="input min-h-[72px] resize-y"
            placeholder={`Items for ${meal.toLowerCase()}`}
            value={values[MEAL_FIELDS[meal]]}
            onChange={setField(MEAL_FIELDS[meal])}
          />
        </div>
      ))}
      <div className="flex items-center justify-end gap-2 border-t border-ink/10 pt-4">
        <button type="button" className="btn-secondary" onClick={onClose}>
          Cancel
        </button>
        <button type="submit" className="btn-primary" disabled={saving}>
          {saving ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> Saving...
            </>
          ) : (
            'Save changes'
          )}
        </button>
      </div>
    </form>
  );
}

export default function MenuPage() {
  const { db, isAdmin } = useApp();
  const [selectedDay, setSelectedDay] = useState(() => getTodayName());
  const [editingDay, setEditingDay] = useState(null);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 30000);
    return () => window.clearInterval(timer);
  }, []);

  const today = getTodayName(now);
  const currentMeal = getCurrentMealSlot(now);

  const menuByDay = useMemo(() => {
    const map = {};
    (db.menus || []).forEach((menu) => {
      map[menu.day] = menu;
    });
    return map;
  }, [db.menus]);

  const menuFor = (day) => menuByDay[day] || {};
  const dishesFor = (day, meal) => menuFor(day)[MEAL_FIELDS[meal]] || [];
  const dayTotal = (day) => MEALS.reduce((sum, meal) => sum + dishesFor(day, meal).length, 0);

  const isToday = selectedDay === today;

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <div className="flex flex-col gap-4 border-b border-ink/10 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Weekly menu</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            What&apos;s being served
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-ink/55">
            Check the meal plan for the week. {isAdmin ? 'As an admin, you can edit any day.' : 'Today and the current meal slot are highlighted.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="inline-flex items-center gap-2 rounded-md border border-ink/10 bg-white px-3 py-2 text-ink/70 dark:bg-white/5">
            <CalendarDays className="h-4 w-4 text-ink/45" />
            <span className="font-medium text-ink">{today}</span>
          </span>
          {currentMeal ? (
            <span className="inline-flex items-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-emerald-800 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Serving now: {currentMeal}
            </span>
          ) : (
            <span className="inline-flex items-center rounded-md border border-ink/10 bg-white px-3 py-2 text-ink/50 dark:bg-white/5">
              No active meal slot
            </span>
          )}
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
        <div className="card h-fit p-3">
          <div className="px-2 pb-2 pt-1">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink/40">Days</p>
          </div>
          <div className="space-y-1">
            {DAYS.map((day) => {
              const active = day === selectedDay;
              const isTodayRow = day === today;
              const count = dayTotal(day);
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => setSelectedDay(day)}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left transition-colors ${
                    active
                      ? 'bg-[#1e3452]/[0.07] text-ink dark:bg-white/10'
                      : 'text-ink/70 hover:bg-mist/40 hover:text-ink'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className={`w-8 text-xs font-semibold ${active ? 'text-[#1e3452] dark:text-sky' : 'text-ink/35'}`}>
                      {day.slice(0, 3)}
                    </span>
                    <span className={`text-sm ${active ? 'font-semibold' : 'font-medium'}`}>{day}</span>
                    {isTodayRow && (
                      <span className="rounded bg-ink/5 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-ink/55 dark:bg-white/10">
                        Today
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-ink/35">{count || ''}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="min-w-0">
          <div className="card overflow-hidden">
            <div className="flex flex-col gap-3 border-b border-ink/10 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <div>
                <div className="flex items-center gap-3">
                  <h2 className="text-xl font-semibold tracking-tight text-ink">{selectedDay}</h2>
                  {isToday && (
                    <span className="inline-flex items-center rounded-md bg-[#1e3452] px-2 py-0.5 text-[11px] font-medium text-white dark:bg-[#3d6a9a]">
                      Today
                    </span>
                  )}
                </div>
                <p className="mt-1 text-sm text-ink/50">
                  {dayTotal(selectedDay)} items planned across four meals.
                </p>
              </div>
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => setEditingDay(selectedDay)}
                  className="btn-secondary self-start"
                >
                  <PencilLine className="h-4 w-4" />
                  Edit menu
                </button>
              )}
            </div>

            {db.menusLoading ? (
              <div className="flex flex-col items-center gap-3 px-6 py-16 text-center">
                <Loader2 className="h-6 w-6 animate-spin text-ink/35" />
                <p className="text-sm text-ink/55">Loading menu...</p>
              </div>
            ) : (
              <div className="divide-y divide-ink/10">
                {MEALS.map((meal) => {
                  const Icon = MEAL_ICONS[meal];
                  const dishes = dishesFor(selectedDay, meal);
                  const isNow = isToday && currentMeal === meal;
                  return (
                    <div
                      key={meal}
                      className={`grid gap-4 px-5 py-5 sm:grid-cols-[220px_minmax(0,1fr)] sm:px-6 ${
                        isNow ? 'bg-emerald-50/50 dark:bg-emerald-500/[0.06]' : ''
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <span className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${
                          isNow
                            ? 'border-emerald-200 bg-white text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300'
                            : 'border-ink/10 bg-paper text-ink/55 dark:bg-white/5'
                        }`}>
                          <Icon className="h-4 w-4" />
                        </span>
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-semibold text-ink">{meal}</p>
                            {isNow && (
                              <span className="text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                                Serving now
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 text-xs text-ink/45">{MEAL_META[meal].time}</p>
                        </div>
                      </div>

                      <div>
                        {dishes.length === 0 ? (
                          <p className="text-sm text-ink/35">No items added.</p>
                        ) : (
                          <div className="flex flex-wrap gap-2">
                            {dishes.map((dish, index) => (
                              <span
                                key={`${dish}-${index}`}
                                className="inline-flex items-center rounded-md border border-ink/10 bg-paper px-2.5 py-1.5 text-sm text-ink/75 dark:bg-white/[0.04]"
                              >
                                {dish}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <p className="mt-4 text-xs text-ink/40">
            {isAdmin
              ? 'Tip: use "Edit menu" to update items. Separate multiple dishes with commas.'
              : 'Menu updates are managed by the mess admin.'}
          </p>
        </div>
      </div>

      <Modal
        open={Boolean(editingDay)}
        onClose={() => setEditingDay(null)}
        title={editingDay ? `Edit ${editingDay} menu` : 'Edit menu'}
        subtitle="Update the dishes for each meal slot."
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
