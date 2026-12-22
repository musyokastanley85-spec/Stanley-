import type { WorkspaceData } from '../types';

export const STORAGE_KEY = 'stanleys_app_workspace_v1';

export function formatDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getOffsetDateKey(offsetDays: number): string {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + offsetDays);
  return formatDateKey(d);
}

export function getLastNDays(count: number): { key: string; weekday: string; dayNum: string; isToday: boolean }[] {
  const todayKey = formatDateKey(new Date());
  const days: { key: string; weekday: string; dayNum: string; isToday: boolean }[] = [];
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - i);
    const key = formatDateKey(d);
    days.push({
      key,
      weekday: d.toLocaleDateString('en-US', { weekday: 'short' }),
      dayNum: String(d.getDate()),
      isToday: key === todayKey,
    });
  }
  return days;
}

export function formatRelativeDate(dateKey: string): string {
  const today = getOffsetDateKey(0);
  const tomorrow = getOffsetDateKey(1);
  const yesterday = getOffsetDateKey(-1);
  if (dateKey === today) return 'Today';
  if (dateKey === tomorrow) return 'Tomorrow';
  if (dateKey === yesterday) return 'Yesterday';
  const parts = dateKey.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return dateKey;
  const d = new Date(parts[0], parts[1] - 1, parts[2]);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function formatUpdatedTimestamp(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const todayKey = formatDateKey(new Date());
  if (formatDateKey(d) === todayKey) {
    return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  }
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function calculateHabitStreak(completedDates: string[]): number {
  const set = new Set(completedDates);
  const today = formatDateKey(new Date());
  const yesterday = getOffsetDateKey(-1);
  let cursorOffset = set.has(today) ? 0 : set.has(yesterday) ? -1 : null;
  if (cursorOffset === null) return 0;

  let streak = 0;
  while (set.has(getOffsetDateKey(cursorOffset))) {
    streak += 1;
    cursorOffset -= 1;
  }
  return streak;
}

export function sanitizeExternalUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function extractHostname(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

export function createId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function getTimeGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning, Stanley';
  if (hour < 17) return 'Good afternoon, Stanley';
  return 'Good evening, Stanley';
}

export function buildInitialData(): WorkspaceData {
  const today = getOffsetDateKey(0);
  const tomorrow = getOffsetDateKey(1);
  const inThreeDays = getOffsetDateKey(3);
  const nowIso = new Date().toISOString();
  const earlierIso = new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString();
  const twoDaysAgoIso = new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString();

  return {
    theme: 'light',
    focus: {
      completedSessions: 2,
      lastSessionDate: today,
      sessionLabel: 'Deep work block',
    },
    tasks: [
      {
        id: 'task_1',
        title: 'Outline weekly goals and top three priorities',
        area: 'Planning',
        priority: 'high',
        dueDate: today,
        completed: false,
        createdAt: nowIso,
      },
      {
        id: 'task_2',
        title: 'Review project budget notes and upcoming milestones',
        area: 'Work',
        priority: 'high',
        dueDate: today,
        completed: false,
        createdAt: nowIso,
      },
      {
        id: 'task_3',
        title: 'Send follow-up message to the team about Friday sync',
        area: 'Work',
        priority: 'medium',
        dueDate: tomorrow,
        completed: false,
        createdAt: earlierIso,
      },
      {
        id: 'task_4',
        title: 'Organize reading list and archive finished articles',
        area: 'Personal',
        priority: 'low',
        dueDate: inThreeDays,
        completed: false,
        createdAt: earlierIso,
      },
      {
        id: 'task_5',
        title: 'Morning inbox triage and calendar check',
        area: 'Planning',
        priority: 'medium',
        dueDate: today,
        completed: true,
        createdAt: earlierIso,
      },
    ],
    notes: [
      {
        id: 'note_1',
        title: 'Weekly priorities & direction',
        category: 'Planning',
        pinned: true,
        updatedAt: nowIso,
        body: `Focus areas for this week:

1. Finish the core proposal draft before Wednesday afternoon.
2. Keep mornings protected for uninterrupted work until 11:30.
3. Wrap up open follow-ups in one batch every afternoon.

Parking lot for later:
- Refresh portfolio links and bio copy
- Plan next month's reading schedule`,
      },
      {
        id: 'note_2',
        title: 'Ideas & quick captures',
        category: 'Ideas',
        pinned: false,
        updatedAt: earlierIso,
        body: `A place to jot down half-formed thoughts before they vanish.

- Keep recurring checklists short enough to finish in ten minutes.
- Write one brief weekly review every Friday at 4:00 PM.
- Bookmark tools worth revisiting instead of keeping twenty browser tabs open.`,
      },
      {
        id: 'note_3',
        title: 'Reading & reference notes',
        category: 'Learning',
        pinned: false,
        updatedAt: twoDaysAgoIso,
        body: `Takeaways worth keeping close:

Clear writing usually comes from deleting the first paragraph and stating the point directly. Good systems reduce the number of tiny decisions you have to repeat each morning.`,
      },
    ],
    habits: [
      {
        id: 'habit_1',
        name: 'Morning planning (10 min)',
        cadence: 'Daily',
        completedDates: [getOffsetDateKey(-4), getOffsetDateKey(-3), getOffsetDateKey(-2), getOffsetDateKey(-1), today],
        createdAt: twoDaysAgoIso,
      },
      {
        id: 'habit_2',
        name: 'Movement or walk (30 min)',
        cadence: 'Daily',
        completedDates: [getOffsetDateKey(-5), getOffsetDateKey(-3), getOffsetDateKey(-2), getOffsetDateKey(-1)],
        createdAt: twoDaysAgoIso,
      },
      {
        id: 'habit_3',
        name: 'Focused reading (20 pages)',
        cadence: 'Daily',
        completedDates: [getOffsetDateKey(-6), getOffsetDateKey(-4), getOffsetDateKey(-2), getOffsetDateKey(-1), today],
        createdAt: twoDaysAgoIso,
      },
      {
        id: 'habit_4',
        name: 'Evening desk reset',
        cadence: 'Weekdays',
        completedDates: [getOffsetDateKey(-3), getOffsetDateKey(-2), getOffsetDateKey(-1)],
        createdAt: twoDaysAgoIso,
      },
    ],
    bookmarks: [
      {
        id: 'bm_1',
        title: 'GitHub',
        url: 'https://github.com',
        category: 'Work',
        note: 'Code repositories, issues, and project reviews.',
        createdAt: twoDaysAgoIso,
      },
      {
        id: 'bm_2',
        title: 'Google Calendar',
        url: 'https://calendar.google.com',
        category: 'Planning',
        note: 'Schedule, meetings, and focus blocks.',
        createdAt: twoDaysAgoIso,
      },
      {
        id: 'bm_3',
        title: 'MDN Web Docs',
        url: 'https://developer.mozilla.org',
        category: 'Reference',
        note: 'Web standards, JavaScript, and CSS documentation.',
        createdAt: twoDaysAgoIso,
      },
      {
        id: 'bm_4',
        title: 'Wikipedia',
        url: 'https://www.wikipedia.org',
        category: 'Reading',
        note: 'Quick background lookups and deep-dive reading.',
        createdAt: twoDaysAgoIso,
      },
    ],
  };
}

export function loadWorkspaceData(): WorkspaceData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return buildInitialData();
    const parsed = JSON.parse(raw) as Partial<WorkspaceData>;
    const fallback = buildInitialData();
    return {
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : fallback.tasks,
      notes: Array.isArray(parsed.notes) ? parsed.notes : fallback.notes,
      habits: Array.isArray(parsed.habits) ? parsed.habits : fallback.habits,
      bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : fallback.bookmarks,
      focus: parsed.focus && typeof parsed.focus.completedSessions === 'number' ? parsed.focus : fallback.focus,
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
    };
  } catch {
    return buildInitialData();
  }
}

export function saveWorkspaceData(data: WorkspaceData): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors gracefully
  }
}
