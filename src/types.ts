export type ViewId = 'overview' | 'tasks' | 'notes' | 'habits' | 'bookmarks';

export type TaskPriority = 'high' | 'medium' | 'low';

export interface TaskItem {
  id: string;
  title: string;
  area: string;
  priority: TaskPriority;
  dueDate: string; // YYYY-MM-DD
  completed: boolean;
  createdAt: string;
}

export interface NoteItem {
  id: string;
  title: string;
  category: string;
  body: string;
  pinned: boolean;
  updatedAt: string;
}

export interface HabitItem {
  id: string;
  name: string;
  cadence: string;
  completedDates: string[]; // YYYY-MM-DD
  createdAt: string;
}

export interface BookmarkItem {
  id: string;
  title: string;
  url: string;
  category: string;
  note: string;
  createdAt: string;
}

export interface FocusState {
  completedSessions: number;
  lastSessionDate: string;
  sessionLabel: string;
}

export interface WorkspaceData {
  tasks: TaskItem[];
  notes: NoteItem[];
  habits: HabitItem[];
  bookmarks: BookmarkItem[];
  focus: FocusState;
  theme: 'light' | 'dark';
}
