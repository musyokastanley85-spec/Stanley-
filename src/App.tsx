import { useCallback, useEffect, useState } from 'react';
import {
  Bookmark,
  CheckSquare,
  FileText,
  Home,
  Menu,
  Moon,
  Plus,
  Repeat,
  Sun,
  X,
} from 'lucide-react';
import type {
  BookmarkItem,
  HabitItem,
  NoteItem,
  TaskItem,
  TaskPriority,
  ViewId,
  WorkspaceData,
} from './types';
import {
  createId,
  formatDateKey,
  getOffsetDateKey,
  loadWorkspaceData,
  saveWorkspaceData,
} from './data/store';
import { OverviewView } from './components/OverviewView';
import { TasksView } from './components/TasksView';
import { NotesView } from './components/NotesView';
import { HabitsView } from './components/HabitsView';
import { BookmarksView } from './components/BookmarksView';

const NAV_ITEMS: { id: ViewId; label: string; icon: typeof Home }[] = [
  { id: 'overview', label: 'Overview', icon: Home },
  { id: 'tasks', label: 'Tasks', icon: CheckSquare },
  { id: 'notes', label: 'Notes', icon: FileText },
  { id: 'habits', label: 'Habits', icon: Repeat },
  { id: 'bookmarks', label: 'Bookmarks', icon: Bookmark },
];

export default function App() {
  const [data, setData] = useState<WorkspaceData>(() => {
    const loaded = loadWorkspaceData();
    const today = formatDateKey(new Date());
    if (loaded.focus.lastSessionDate !== today) {
      return {
        ...loaded,
        focus: {
          ...loaded.focus,
          completedSessions: 0,
          lastSessionDate: today,
        },
      };
    }
    return loaded;
  });

  const [activeView, setActiveView] = useState<ViewId>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(
    () => data.notes[0]?.id ?? null
  );

  const [taskComposerOpen, setTaskComposerOpen] = useState(false);
  const [habitComposerOpen, setHabitComposerOpen] = useState(false);
  const [bookmarkComposerOpen, setBookmarkComposerOpen] = useState(false);

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (data.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [data.theme]);

  // Persist workspace changes to localStorage
  useEffect(() => {
    saveWorkspaceData(data);
  }, [data]);

  const navigateTo = useCallback((view: ViewId) => {
    setActiveView(view);
    setMobileMenuOpen(false);
  }, []);

  const toggleTheme = useCallback(() => {
    setData((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  }, []);

  // Task handlers
  const handleAddTask = useCallback(
    (payload: { title: string; area: string; priority: TaskPriority; dueDate: string }) => {
      const next: TaskItem = {
        id: createId('task'),
        title: payload.title,
        area: payload.area,
        priority: payload.priority,
        dueDate: payload.dueDate,
        completed: false,
        createdAt: new Date().toISOString(),
      };
      setData((prev) => ({ ...prev, tasks: [next, ...prev.tasks] }));
    },
    []
  );

  const handleQuickAddTask = useCallback((title: string) => {
    const next: TaskItem = {
      id: createId('task'),
      title,
      area: 'Planning',
      priority: 'medium',
      dueDate: getOffsetDateKey(0),
      completed: false,
      createdAt: new Date().toISOString(),
    };
    setData((prev) => ({ ...prev, tasks: [next, ...prev.tasks] }));
  }, []);

  const handleToggleTask = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)),
    }));
  }, []);

  const handleUpdateTaskPriority = useCallback((id: string, priority: TaskPriority) => {
    setData((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === id ? { ...t, priority } : t)),
    }));
  }, []);

  const handleDeleteTask = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== id),
    }));
  }, []);

  const handleClearCompletedTasks = useCallback(() => {
    setData((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => !t.completed),
    }));
  }, []);

  // Note handlers
  const handleCreateNote = useCallback(() => {
    const newNote: NoteItem = {
      id: createId('note'),
      title: '',
      category: 'Ideas',
      body: '',
      pinned: false,
      updatedAt: new Date().toISOString(),
    };
    setData((prev) => ({ ...prev, notes: [newNote, ...prev.notes] }));
    setSelectedNoteId(newNote.id);
    setActiveView('notes');
    setMobileMenuOpen(false);
  }, []);

  const handleOpenNote = useCallback((noteId: string) => {
    setSelectedNoteId(noteId);
    setActiveView('notes');
    setMobileMenuOpen(false);
  }, []);

  const handleUpdateNote = useCallback(
    (id: string, patch: Partial<Pick<NoteItem, 'title' | 'body' | 'category' | 'pinned'>>) => {
      setData((prev) => ({
        ...prev,
        notes: prev.notes.map((n) =>
          n.id === id ? { ...n, ...patch, updatedAt: new Date().toISOString() } : n
        ),
      }));
    },
    []
  );

  const handleDeleteNote = useCallback((id: string) => {
    setData((prev) => {
      const remaining = prev.notes.filter((n) => n.id !== id);
      setSelectedNoteId((current) => (current === id ? remaining[0]?.id ?? null : current));
      return { ...prev, notes: remaining };
    });
  }, []);

  // Habit handlers
  const handleAddHabit = useCallback((payload: { name: string; cadence: string }) => {
    const newHabit: HabitItem = {
      id: createId('habit'),
      name: payload.name,
      cadence: payload.cadence,
      completedDates: [],
      createdAt: new Date().toISOString(),
    };
    setData((prev) => ({ ...prev, habits: [...prev.habits, newHabit] }));
  }, []);

  const handleToggleHabitDate = useCallback((habitId: string, dateKey: string) => {
    setData((prev) => ({
      ...prev,
      habits: prev.habits.map((h) => {
        if (h.id !== habitId) return h;
        const exists = h.completedDates.includes(dateKey);
        return {
          ...h,
          completedDates: exists
            ? h.completedDates.filter((d) => d !== dateKey)
            : [...h.completedDates, dateKey],
        };
      }),
    }));
  }, []);

  const handleToggleHabitToday = useCallback(
    (habitId: string) => {
      handleToggleHabitDate(habitId, formatDateKey(new Date()));
    },
    [handleToggleHabitDate]
  );

  const handleDeleteHabit = useCallback((habitId: string) => {
    setData((prev) => ({
      ...prev,
      habits: prev.habits.filter((h) => h.id !== habitId),
    }));
  }, []);

  // Bookmark handlers
  const handleAddBookmark = useCallback(
    (payload: { title: string; url: string; category: string; note: string }) => {
      const newBookmark: BookmarkItem = {
        id: createId('bm'),
        title: payload.title,
        url: payload.url,
        category: payload.category,
        note: payload.note,
        createdAt: new Date().toISOString(),
      };
      setData((prev) => ({ ...prev, bookmarks: [newBookmark, ...prev.bookmarks] }));
    },
    []
  );

  const handleDeleteBookmark = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      bookmarks: prev.bookmarks.filter((b) => b.id !== id),
    }));
  }, []);

  // Focus handlers
  const handleUpdateFocusLabel = useCallback((label: string) => {
    setData((prev) => ({
      ...prev,
      focus: { ...prev.focus, sessionLabel: label },
    }));
  }, []);

  const handleCompleteFocusSession = useCallback(() => {
    const today = formatDateKey(new Date());
    setData((prev) => ({
      ...prev,
      focus: {
        ...prev.focus,
        lastSessionDate: today,
        completedSessions:
          prev.focus.lastSessionDate === today ? prev.focus.completedSessions + 1 : 1,
      },
    }));
  }, []);

  // Context-aware top bar action
  const primaryAction = (() => {
    switch (activeView) {
      case 'overview':
      case 'tasks':
        return {
          label: 'New task',
          onClick: () => {
            setActiveView('tasks');
            setTaskComposerOpen(true);
          },
        };
      case 'notes':
        return {
          label: 'New note',
          onClick: handleCreateNote,
        };
      case 'habits':
        return {
          label: 'New habit',
          onClick: () => setHabitComposerOpen(true),
        };
      case 'bookmarks':
        return {
          label: 'Add link',
          onClick: () => setBookmarkComposerOpen(true),
        };
    }
  })();

  const activeNavLabel = NAV_ITEMS.find((item) => item.id === activeView)?.label ?? 'Overview';

  const openTaskCount = data.tasks.filter((t) => !t.completed).length;

  const sidebarContent = (
    <div className="flex flex-col h-full">
      <div className="h-16 px-6 flex items-center justify-between border-b border-slate-200 dark:border-slate-800 shrink-0">
        <button
          type="button"
          onClick={() => navigateTo('overview')}
          className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Stanley&apos;s App
        </button>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          aria-label="Close navigation menu"
          className="lg:hidden p-1.5 text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 rounded-md cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto" aria-label="Workspace sections">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => navigateTo(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 ${
                isActive
                  ? 'bg-slate-200/75 dark:bg-[#1C2330] text-slate-900 dark:text-slate-50'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/40 dark:hover:bg-[#171D27] hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </span>
              {item.id === 'tasks' && openTaskCount > 0 && (
                <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  {openTaskCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <div
            aria-hidden="true"
            className="w-8 h-8 rounded-full bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-semibold flex items-center justify-center shrink-0"
          >
            SM
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
              Stanley
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
              Personal desk
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={toggleTheme}
          aria-label={data.theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
        >
          {data.theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F6F7F9] dark:bg-[#0D1015] text-slate-900 dark:text-slate-100 flex">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-60 xl:w-64 lg:fixed lg:inset-y-0 bg-[#F0F2F5] dark:bg-[#10141B] border-r border-slate-200 dark:border-slate-800">
        {sidebarContent}
      </aside>

      {/* Mobile drawer overlay */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-40 flex">
          <div
            className="fixed inset-0 bg-slate-950/40"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-50 w-64 max-w-[82vw] bg-[#F0F2F5] dark:bg-[#10141B] border-r border-slate-200 dark:border-slate-800 h-full">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main content area */}
      <div className="flex-1 flex flex-col lg:pl-60 xl:pl-64 min-w-0">
        <header className="sticky top-0 z-30 h-16 px-4 sm:px-8 bg-[#F6F7F9]/90 dark:bg-[#0D1015]/90 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100 rounded-lg cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-slate-500 dark:text-slate-400 hidden sm:inline whitespace-nowrap shrink-0">
                Workspace
              </span>
              <span className="text-slate-300 dark:text-slate-700 hidden sm:inline" aria-hidden="true">
                /
              </span>
              <span className="font-medium text-slate-900 dark:text-slate-100 truncate">
                {activeNavLabel}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={primaryAction.onClick}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-800 hover:bg-blue-900 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-blue-700"
          >
            <Plus className="w-4 h-4" />
            <span>{primaryAction.label}</span>
          </button>
        </header>

        <main className="flex-1 w-full max-w-[1200px] mx-auto px-4 sm:px-8 py-8">
          {activeView === 'overview' && (
            <OverviewView
              tasks={data.tasks}
              notes={data.notes}
              habits={data.habits}
              focus={data.focus}
              onToggleTask={handleToggleTask}
              onQuickAddTask={handleQuickAddTask}
              onToggleHabitToday={handleToggleHabitToday}
              onOpenNote={handleOpenNote}
              onNavigate={navigateTo}
              onUpdateFocusLabel={handleUpdateFocusLabel}
              onCompleteFocusSession={handleCompleteFocusSession}
            />
          )}

          {activeView === 'tasks' && (
            <TasksView
              tasks={data.tasks}
              composerOpen={taskComposerOpen}
              onCloseComposer={() => setTaskComposerOpen(false)}
              onAddTask={handleAddTask}
              onToggleTask={handleToggleTask}
              onUpdatePriority={handleUpdateTaskPriority}
              onDeleteTask={handleDeleteTask}
              onClearCompleted={handleClearCompletedTasks}
            />
          )}

          {activeView === 'notes' && (
            <NotesView
              notes={data.notes}
              selectedNoteId={selectedNoteId}
              onSelectNote={setSelectedNoteId}
              onCreateNote={handleCreateNote}
              onUpdateNote={handleUpdateNote}
              onDeleteNote={handleDeleteNote}
            />
          )}

          {activeView === 'habits' && (
            <HabitsView
              habits={data.habits}
              composerOpen={habitComposerOpen}
              onCloseComposer={() => setHabitComposerOpen(false)}
              onAddHabit={handleAddHabit}
              onToggleHabitDate={handleToggleHabitDate}
              onDeleteHabit={handleDeleteHabit}
            />
          )}

          {activeView === 'bookmarks' && (
            <BookmarksView
              bookmarks={data.bookmarks}
              composerOpen={bookmarkComposerOpen}
              onCloseComposer={() => setBookmarkComposerOpen(false)}
              onAddBookmark={handleAddBookmark}
              onDeleteBookmark={handleDeleteBookmark}
            />
          )}
        </main>
      </div>
    </div>
  );
}
