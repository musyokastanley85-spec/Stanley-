import { useEffect, useState, type FormEvent } from 'react';
import { Check, Search, Trash2, X } from 'lucide-react';
import type { TaskItem, TaskPriority } from '../types';
import { formatRelativeDate, getOffsetDateKey } from '../data/store';

interface TasksViewProps {
  tasks: TaskItem[];
  composerOpen: boolean;
  onCloseComposer: () => void;
  onAddTask: (payload: { title: string; area: string; priority: TaskPriority; dueDate: string }) => void;
  onToggleTask: (id: string) => void;
  onUpdatePriority: (id: string, priority: TaskPriority) => void;
  onDeleteTask: (id: string) => void;
  onClearCompleted: () => void;
}

type StatusFilter = 'active' | 'completed' | 'all';

const AREAS = ['Planning', 'Work', 'Personal', 'Learning'];

export function TasksView({
  tasks,
  composerOpen,
  onCloseComposer,
  onAddTask,
  onToggleTask,
  onUpdatePriority,
  onDeleteTask,
  onClearCompleted,
}: TasksViewProps) {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('active');
  const [areaFilter, setAreaFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const [title, setTitle] = useState('');
  const [area, setArea] = useState('Work');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [dueDate, setDueDate] = useState(getOffsetDateKey(0));

  useEffect(() => {
    if (composerOpen) {
      setDueDate(getOffsetDateKey(0));
    }
  }, [composerOpen]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    onAddTask({
      title: trimmed,
      area,
      priority,
      dueDate: dueDate || getOffsetDateKey(0),
    });
    setTitle('');
    setPriority('medium');
    onCloseComposer();
  };

  const uniqueAreas = ['All', ...Array.from(new Set([...AREAS, ...tasks.map((t) => t.area)]))];
  const completedCount = tasks.filter((t) => t.completed).length;
  const activeCount = tasks.length - completedCount;

  const priorityOrder = { high: 0, medium: 1, low: 2 };
  const filteredTasks = tasks
    .filter((task) => {
      if (statusFilter === 'active' && task.completed) return false;
      if (statusFilter === 'completed' && !task.completed) return false;
      if (areaFilter !== 'All' && task.area !== areaFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return task.title.toLowerCase().includes(q) || task.area.toLowerCase().includes(q);
      }
      return true;
    })
    .sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      if (a.dueDate !== b.dueDate) return a.dueDate.localeCompare(b.dueDate);
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
            Tasks
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            {activeCount} active · {completedCount} completed
          </p>
        </div>

        {completedCount > 0 && (
          <button
            type="button"
            onClick={onClearCompleted}
            className="text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-red-700 dark:hover:text-red-400 transition-colors self-start sm:self-auto whitespace-nowrap shrink-0 cursor-pointer"
          >
            Clear completed ({completedCount})
          </button>
        )}
      </div>

      {/* Expandable task creation panel */}
      {composerOpen && (
        <form
          onSubmit={handleSubmit}
          className="bg-white dark:bg-[#141922] border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4"
        >
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Add a task</h2>
            <button
              type="button"
              onClick={onCloseComposer}
              aria-label="Close task form"
              className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-md cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <input
            type="text"
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Describe the task..."
            className="w-full bg-slate-50 dark:bg-[#0D1015] border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-700 dark:focus:ring-blue-500"
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="block">
              <span className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Area</span>
              <select
                value={area}
                onChange={(e) => setArea(e.target.value)}
                className="w-full bg-slate-50 dark:bg-[#0D1015] border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-700"
              >
                {AREAS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Priority</span>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
                className="w-full bg-slate-50 dark:bg-[#0D1015] border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-700"
              >
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </label>

            <label className="block">
              <span className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Due date</span>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full bg-slate-50 dark:bg-[#0D1015] border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm font-mono text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
            </label>
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onCloseComposer}
              className="px-4 py-2 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!title.trim()}
              className="px-4 py-2 rounded-lg bg-blue-800 hover:bg-blue-900 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-sm font-medium disabled:opacity-40 transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              Save task
            </button>
          </div>
        </form>
      )}

      {/* Filter toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-[#141922] rounded-lg self-start border border-transparent dark:border-slate-800">
          {(['active', 'completed', 'all'] as StatusFilter[]).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md capitalize transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                statusFilter === status
                  ? 'bg-white dark:bg-[#1E2532] text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2.5 flex-wrap sm:flex-nowrap">
          <select
            value={areaFilter}
            onChange={(e) => setAreaFilter(e.target.value)}
            aria-label="Filter by area"
            className="bg-white dark:bg-[#141922] border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-700"
          >
            {uniqueAreas.map((item) => (
              <option key={item} value={item}>
                {item === 'All' ? 'All areas' : item}
              </option>
            ))}
          </select>

          <div className="relative flex-1 sm:w-60">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tasks..."
              className="w-full bg-white dark:bg-[#141922] border border-slate-200 dark:border-slate-800 rounded-lg pl-9 pr-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-700"
            />
          </div>
        </div>
      </div>

      {/* Task table list */}
      <section className="bg-white dark:bg-[#141922] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        {filteredTasks.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              No tasks match your current filters.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {filteredTasks.map((task) => {
              const isOverdue = !task.completed && task.dueDate < getOffsetDateKey(0);
              return (
                <li
                  key={task.id}
                  className="px-5 py-3.5 flex items-center gap-4 hover:bg-slate-50/80 dark:hover:bg-[#19202B] transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => onToggleTask(task.id)}
                    aria-label={task.completed ? `Mark "${task.title}" active` : `Complete "${task.title}"`}
                    className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 ${
                      task.completed
                        ? 'bg-emerald-700 dark:bg-emerald-600 text-white'
                        : 'border border-slate-300 dark:border-slate-600 hover:border-blue-700 dark:hover:border-blue-500'
                    }`}
                  >
                    {task.completed && <Check className="w-3.5 h-3.5" />}
                  </button>

                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-sm font-medium leading-snug ${
                        task.completed
                          ? 'text-slate-400 dark:text-slate-500 line-through'
                          : 'text-slate-900 dark:text-slate-100'
                      }`}
                    >
                      {task.title}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 flex-wrap">
                      <span>{task.area}</span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={`font-mono tabular-nums ${
                          isOverdue ? 'text-red-700 dark:text-red-400 font-medium' : ''
                        }`}
                      >
                        {formatRelativeDate(task.dueDate)}
                        {isOverdue ? ' (Overdue)' : ''}
                      </span>
                    </p>
                  </div>

                  <select
                    value={task.priority}
                    onChange={(e) => onUpdatePriority(task.id, e.target.value as TaskPriority)}
                    aria-label={`Priority for ${task.title}`}
                    className={`text-xs font-medium bg-transparent border border-transparent hover:border-slate-200 dark:hover:border-slate-700 rounded-md px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-700 cursor-pointer shrink-0 ${
                      task.completed
                        ? 'text-slate-400 dark:text-slate-500'
                        : task.priority === 'high'
                        ? 'text-red-700 dark:text-red-400'
                        : task.priority === 'medium'
                        ? 'text-amber-700 dark:text-amber-400'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>

                  <button
                    type="button"
                    onClick={() => onDeleteTask(task.id)}
                    aria-label={`Delete "${task.title}"`}
                    className="p-1.5 text-slate-400 hover:text-red-700 dark:hover:text-red-400 rounded-md transition-colors shrink-0 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
