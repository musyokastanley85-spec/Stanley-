import { useState, type FormEvent } from 'react';
import { ArrowRight, Check, Plus } from 'lucide-react';
import type { FocusState, HabitItem, NoteItem, TaskItem, ViewId } from '../types';
import {
  formatDateKey,
  formatRelativeDate,
  formatUpdatedTimestamp,
  getOffsetDateKey,
  getTimeGreeting,
} from '../data/store';
import { FocusTimer } from './FocusTimer';

const HERO_BANNER_SRC = '/src/assets/images/stanley_desk_banner_1797931383237.jpg';

interface OverviewViewProps {
  tasks: TaskItem[];
  notes: NoteItem[];
  habits: HabitItem[];
  focus: FocusState;
  onToggleTask: (id: string) => void;
  onQuickAddTask: (title: string) => void;
  onToggleHabitToday: (habitId: string) => void;
  onOpenNote: (noteId: string) => void;
  onNavigate: (view: ViewId) => void;
  onUpdateFocusLabel: (label: string) => void;
  onCompleteFocusSession: () => void;
}

export function OverviewView({
  tasks,
  notes,
  habits,
  focus,
  onToggleTask,
  onQuickAddTask,
  onToggleHabitToday,
  onOpenNote,
  onNavigate,
  onUpdateFocusLabel,
  onCompleteFocusSession,
}: OverviewViewProps) {
  const [quickTask, setQuickTask] = useState('');
  const [imageFailed, setImageFailed] = useState(false);

  const todayKey = formatDateKey(new Date());
  const todayFormatted = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  const openTasks = tasks.filter((t) => !t.completed);
  const dueTodayCount = openTasks.filter((t) => t.dueDate <= getOffsetDateKey(0)).length;
  const habitsDoneToday = habits.filter((h) => h.completedDates.includes(todayKey)).length;

  const priorityOrder = { high: 0, medium: 1, low: 2 };
  const topTasks = [...openTasks]
    .sort((a, b) => {
      if (a.dueDate !== b.dueDate) return a.dueDate.localeCompare(b.dueDate);
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    })
    .slice(0, 5);

  const recentNotes = [...notes]
    .sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return b.updatedAt.localeCompare(a.updatedAt);
    })
    .slice(0, 3);

  const handleQuickSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = quickTask.trim();
    if (!trimmed) return;
    onQuickAddTask(trimmed);
    setQuickTask('');
  };

  return (
    <div className="space-y-8">
      {/* Greeting split banner */}
      <section className="grid grid-cols-1 lg:grid-cols-12 bg-white dark:bg-[#141922] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden items-stretch">
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-center">
          <p className="text-sm text-slate-500 dark:text-slate-400">{todayFormatted}</p>
          <h1 className="mt-2 text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
            {getTimeGreeting()}
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-slate-600 dark:text-slate-400 max-w-xl">
            Everything for your day in one quiet workspace. Capture tasks, work through focused blocks, keep track of daily habits, and save the links you return to.
          </p>
        </div>

        <div className="lg:col-span-5 relative min-h-[180px] lg:min-h-[210px] bg-gradient-to-br from-slate-200 via-slate-100 to-slate-300 dark:from-slate-800 dark:via-slate-900 dark:to-slate-800">
          {!imageFailed ? (
            <img
              src={HERO_BANNER_SRC}
              alt="Minimalist studio desk in soft morning light with an espresso cup and open linen notebook"
              referrerPolicy="no-referrer"
              onError={() => setImageFailed(true)}
              className="w-full h-full object-cover object-center lg:absolute lg:inset-0"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center p-6 text-slate-500 dark:text-slate-400 text-sm">
              Stanley&apos;s Workspace
            </div>
          )}
        </div>
      </section>

      {/* Clean horizontal summary strip — no nested cards */}
      <section
        aria-label="Workspace summary"
        className="grid grid-cols-2 lg:grid-cols-4 border-y border-slate-200 dark:border-slate-800 py-5 gap-y-5"
      >
        <div className="pr-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Open tasks</p>
          <p className="mt-1 text-2xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            {openTasks.length}
          </p>
        </div>
        <div className="pl-4 sm:pl-6 lg:border-l border-slate-200 dark:border-slate-800">
          <p className="text-xs text-slate-500 dark:text-slate-400">Due today</p>
          <p className="mt-1 text-2xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            {dueTodayCount}
          </p>
        </div>
        <div className="pr-4 lg:pl-6 lg:border-l border-slate-200 dark:border-slate-800">
          <p className="text-xs text-slate-500 dark:text-slate-400">Habits logged</p>
          <p className="mt-1 text-2xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            {habitsDoneToday}/{habits.length}
          </p>
        </div>
        <div className="pl-4 sm:pl-6 lg:border-l border-slate-200 dark:border-slate-800">
          <p className="text-xs text-slate-500 dark:text-slate-400">Focus sessions</p>
          <p className="mt-1 text-2xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            {focus.completedSessions}
          </p>
        </div>
      </section>

      {/* Main two-column workspace grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left column: Priorities & Recent notes */}
        <div className="lg:col-span-7 space-y-8">
          {/* Today's priorities */}
          <section className="bg-white dark:bg-[#141922] border border-slate-200 dark:border-slate-800 rounded-xl p-6">
            <div className="flex items-center justify-between gap-4 mb-4">
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Up Next
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('tasks')}
                className="inline-flex items-center gap-1 text-xs font-medium text-blue-800 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>All tasks</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <form onSubmit={handleQuickSubmit} className="flex items-center gap-2 mb-4 pb-4 border-b border-slate-100 dark:border-slate-800">
              <input
                type="text"
                value={quickTask}
                onChange={(e) => setQuickTask(e.target.value)}
                placeholder="Add a quick task for today..."
                className="flex-1 min-w-0 bg-slate-50 dark:bg-[#0D1015] border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-700 dark:focus:ring-blue-500"
              />
              <button
                type="submit"
                disabled={!quickTask.trim()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-sm font-medium hover:bg-slate-800 dark:hover:bg-white disabled:opacity-40 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
              >
                <Plus className="w-4 h-4" />
                <span>Add</span>
              </button>
            </form>

            {topTasks.length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  All clear for now. Add a task above whenever something comes up.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {topTasks.map((task) => {
                  const priorityText =
                    task.priority === 'high'
                      ? 'High priority'
                      : task.priority === 'medium'
                      ? 'Medium priority'
                      : 'Low priority';
                  const priorityClass =
                    task.priority === 'high'
                      ? 'text-red-700 dark:text-red-400'
                      : task.priority === 'medium'
                      ? 'text-amber-700 dark:text-amber-400'
                      : 'text-slate-500 dark:text-slate-400';

                  return (
                    <li key={task.id} className="py-3 first:pt-1 last:pb-1 flex items-start gap-3">
                      <button
                        type="button"
                        onClick={() => onToggleTask(task.id)}
                        aria-label={`Mark "${task.title}" as completed`}
                        className="mt-0.5 w-5 h-5 rounded-md border border-slate-300 dark:border-slate-600 hover:border-blue-700 dark:hover:border-blue-500 flex items-center justify-center shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
                      >
                        <Check className="w-3.5 h-3.5 text-transparent" />
                      </button>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-slate-900 dark:text-slate-100 leading-snug">
                          {task.title}
                        </p>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 flex-wrap">
                          <span>{task.area}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">{formatRelativeDate(task.dueDate)}</span>
                          <span aria-hidden="true">·</span>
                          <span className={priorityClass}>{priorityText}</span>
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {/* Recent notes */}
          <section className="bg-white dark:bg-[#141922] border border-slate-200 dark:border-slate-800 rounded-xl p-6">
            <div className="flex items-center justify-between gap-4 mb-4">
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Recent Notes
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('notes')}
                className="inline-flex items-center gap-1 text-xs font-medium text-blue-800 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Open notebook</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {recentNotes.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400 py-4">
                No notes yet. Open the notebook to start writing.
              </p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {recentNotes.map((note) => {
                  const preview = note.body.replace(/\s+/g, ' ').trim();
                  return (
                    <button
                      key={note.id}
                      type="button"
                      onClick={() => onOpenNote(note.id)}
                      className="w-full text-left py-3.5 first:pt-1 last:pb-1 group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 rounded-md"
                    >
                      <div className="flex items-baseline justify-between gap-4">
                        <h3 className="text-sm font-medium text-slate-900 dark:text-slate-100 group-hover:text-blue-800 dark:group-hover:text-blue-400 transition-colors truncate">
                          {note.title || 'Untitled note'}
                        </h3>
                        <span className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums whitespace-nowrap shrink-0">
                          {formatUpdatedTimestamp(note.updatedAt)}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                        {note.category}
                        {note.pinned ? ' · Pinned' : ''}
                        {preview ? ` · ${preview}` : ''}
                      </p>
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* Right column: Focus timer & Today's habits */}
        <div className="lg:col-span-5 space-y-8">
          <FocusTimer
            focus={focus}
            onUpdateLabel={onUpdateFocusLabel}
            onCompleteSession={onCompleteFocusSession}
          />

          <section className="bg-white dark:bg-[#141922] border border-slate-200 dark:border-slate-800 rounded-xl p-6">
            <div className="flex items-center justify-between gap-4 mb-4">
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Today&apos;s Habits
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('habits')}
                className="inline-flex items-center gap-1 text-xs font-medium text-blue-800 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Weekly view</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {habits.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400 py-4">
                No habits added yet. Visit Habits to set up your daily routines.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {habits.map((habit) => {
                  const done = habit.completedDates.includes(todayKey);
                  return (
                    <li key={habit.id} className="py-3 first:pt-1 last:pb-1">
                      <button
                        type="button"
                        onClick={() => onToggleHabitToday(habit.id)}
                        className="w-full flex items-center justify-between gap-3 text-left cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 rounded-md"
                      >
                        <div className="min-w-0">
                          <p
                            className={`text-sm font-medium transition-colors truncate ${
                              done
                                ? 'text-slate-400 dark:text-slate-500 line-through'
                                : 'text-slate-900 dark:text-slate-100 group-hover:text-blue-800 dark:group-hover:text-blue-400'
                            }`}
                          >
                            {habit.name}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            {habit.cadence} · {done ? 'Done today' : 'Not logged yet'}
                          </p>
                        </div>
                        <span
                          className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 transition-colors ${
                            done
                              ? 'bg-emerald-700 dark:bg-emerald-600 text-white'
                              : 'border border-slate-300 dark:border-slate-600 group-hover:border-blue-700 dark:group-hover:border-blue-500'
                          }`}
                        >
                          {done && <Check className="w-3.5 h-3.5" />}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
