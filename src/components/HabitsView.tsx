import { useState, type FormEvent } from 'react';
import { Check, Trash2, X } from 'lucide-react';
import type { HabitItem } from '../types';
import { calculateHabitStreak, getLastNDays } from '../data/store';

interface HabitsViewProps {
  habits: HabitItem[];
  composerOpen: boolean;
  onCloseComposer: () => void;
  onAddHabit: (payload: { name: string; cadence: string }) => void;
  onToggleHabitDate: (habitId: string, dateKey: string) => void;
  onDeleteHabit: (habitId: string) => void;
}

export function HabitsView({
  habits,
  composerOpen,
  onCloseComposer,
  onAddHabit,
  onToggleHabitDate,
  onDeleteHabit,
}: HabitsViewProps) {
  const [name, setName] = useState('');
  const [cadence, setCadence] = useState('Daily');

  const days = getLastNDays(7);
  const todayKey = days[days.length - 1].key;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    onAddHabit({ name: trimmed, cadence });
    setName('');
    setCadence('Daily');
    onCloseComposer();
  };

  const totalDoneToday = habits.filter((h) => h.completedDates.includes(todayKey)).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
          Habits
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400 font-mono tabular-nums">
          {totalDoneToday} of {habits.length} logged today · Last 7 days
        </p>
      </div>

      {composerOpen && (
        <form
          onSubmit={handleSubmit}
          className="bg-white dark:bg-[#141922] border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4"
        >
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Add a habit</h2>
            <button
              type="button"
              onClick={onCloseComposer}
              aria-label="Close habit form"
              className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-md cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="block sm:col-span-2">
              <span className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Habit name</span>
              <input
                type="text"
                autoFocus
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Morning walk (20 min)"
                className="w-full bg-slate-50 dark:bg-[#0D1015] border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
            </label>

            <label className="block">
              <span className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Cadence</span>
              <select
                value={cadence}
                onChange={(e) => setCadence(e.target.value)}
                className="w-full bg-slate-50 dark:bg-[#0D1015] border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-700"
              >
                <option value="Daily">Daily</option>
                <option value="Weekdays">Weekdays</option>
                <option value="3x weekly">3x weekly</option>
              </select>
            </label>
          </div>

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onCloseComposer}
              className="px-4 py-2 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!name.trim()}
              className="px-4 py-2 rounded-lg bg-blue-800 hover:bg-blue-900 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-sm font-medium disabled:opacity-40 transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              Save habit
            </button>
          </div>
        </form>
      )}

      <section className="bg-white dark:bg-[#141922] border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto">
        {habits.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              No habits tracked yet. Add a daily routine to build momentum.
            </p>
          </div>
        ) : (
          <table className="w-full min-w-[680px] border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800">
                <th className="text-left text-xs font-medium text-slate-500 dark:text-slate-400 px-5 py-3.5">
                  Routine
                </th>
                {days.map((day) => (
                  <th
                    key={day.key}
                    className={`text-center px-2 py-3.5 w-14 ${
                      day.isToday
                        ? 'text-blue-800 dark:text-blue-400'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    <div className="text-xs font-medium">{day.weekday}</div>
                    <div className="text-xs font-mono tabular-nums mt-0.5">{day.dayNum}</div>
                  </th>
                ))}
                <th className="text-right text-xs font-medium text-slate-500 dark:text-slate-400 px-5 py-3.5 w-28">
                  Streak
                </th>
                <th className="w-12 px-2 py-3.5" aria-label="Actions" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {habits.map((habit) => {
                const streak = calculateHabitStreak(habit.completedDates);
                return (
                  <tr
                    key={habit.id}
                    className="hover:bg-slate-50/70 dark:hover:bg-[#19202B] transition-colors"
                  >
                    <td className="px-5 py-4">
                      <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                        {habit.name}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {habit.cadence}
                      </p>
                    </td>

                    {days.map((day) => {
                      const done = habit.completedDates.includes(day.key);
                      return (
                        <td key={day.key} className="text-center px-2 py-4">
                          <button
                            type="button"
                            onClick={() => onToggleHabitDate(habit.id, day.key)}
                            aria-label={`${habit.name} on ${day.weekday} ${day.dayNum}: ${done ? 'completed' : 'not completed'}`}
                            aria-pressed={done}
                            className={`w-8 h-8 rounded-lg inline-flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 ${
                              done
                                ? 'bg-emerald-700 dark:bg-emerald-600 text-white'
                                : day.isToday
                                ? 'border border-blue-300 dark:border-blue-700 hover:bg-blue-50 dark:hover:bg-blue-950/30'
                                : 'border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                            }`}
                          >
                            {done && <Check className="w-4 h-4" />}
                          </button>
                        </td>
                      );
                    })}

                    <td className="px-5 py-4 text-right font-mono tabular-nums text-sm text-slate-700 dark:text-slate-300">
                      {streak} {streak === 1 ? 'day' : 'days'}
                    </td>

                    <td className="px-2 py-4 text-center">
                      <button
                        type="button"
                        onClick={() => onDeleteHabit(habit.id)}
                        aria-label={`Delete habit "${habit.name}"`}
                        className="p-1.5 text-slate-400 hover:text-red-700 dark:hover:text-red-400 rounded-md transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
