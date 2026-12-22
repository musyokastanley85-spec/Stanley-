import { useMemo, useState } from 'react';
import { Pin, Plus, Search, Trash2 } from 'lucide-react';
import type { NoteItem } from '../types';
import { formatUpdatedTimestamp } from '../data/store';

interface NotesViewProps {
  notes: NoteItem[];
  selectedNoteId: string | null;
  onSelectNote: (id: string) => void;
  onCreateNote: () => void;
  onUpdateNote: (id: string, patch: Partial<Pick<NoteItem, 'title' | 'body' | 'category' | 'pinned'>>) => void;
  onDeleteNote: (id: string) => void;
}

const NOTE_CATEGORIES = ['Planning', 'Ideas', 'Work', 'Learning', 'Personal'];

export function NotesView({
  notes,
  selectedNoteId,
  onSelectNote,
  onCreateNote,
  onUpdateNote,
  onDeleteNote,
}: NotesViewProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const sortedNotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...notes]
      .filter((note) => {
        if (!q) return true;
        return (
          note.title.toLowerCase().includes(q) ||
          note.body.toLowerCase().includes(q) ||
          note.category.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return b.updatedAt.localeCompare(a.updatedAt);
      });
  }, [notes, searchQuery]);

  const activeNote =
    notes.find((n) => n.id === selectedNoteId) ?? sortedNotes[0] ?? null;

  const wordCount = activeNote
    ? activeNote.body
        .trim()
        .split(/\s+/)
        .filter(Boolean).length
    : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
          Notes
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400 font-mono tabular-nums">
          {notes.length} {notes.length === 1 ? 'note' : 'notes'} saved locally
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left note list */}
        <section className="lg:col-span-4 bg-white dark:bg-[#141922] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden flex flex-col max-h-[640px]">
          <div className="p-3.5 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search notes..."
                className="w-full bg-slate-50 dark:bg-[#0D1015] border border-slate-200 dark:border-slate-700 rounded-lg pl-9 pr-3 py-1.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
            </div>
            <button
              type="button"
              onClick={onCreateNote}
              aria-label="Create note"
              className="p-2 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-white transition-colors shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          <div className="overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/80">
            {sortedNotes.length === 0 ? (
              <p className="p-6 text-sm text-center text-slate-500 dark:text-slate-400">
                No matching notes.
              </p>
            ) : (
              sortedNotes.map((note) => {
                const isSelected = activeNote?.id === note.id;
                const preview = note.body.replace(/\s+/g, ' ').trim();
                return (
                  <button
                    key={note.id}
                    type="button"
                    onClick={() => onSelectNote(note.id)}
                    className={`w-full text-left px-4 py-3.5 transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-blue-50/70 dark:bg-blue-950/30'
                        : 'hover:bg-slate-50 dark:hover:bg-[#19202B]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-sm font-medium truncate ${
                          isSelected
                            ? 'text-blue-900 dark:text-blue-300'
                            : 'text-slate-900 dark:text-slate-100'
                        }`}
                      >
                        {note.title || 'Untitled note'}
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums whitespace-nowrap shrink-0">
                        {formatUpdatedTimestamp(note.updatedAt)}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                      {note.pinned ? 'Pinned · ' : ''}
                      {preview || 'Empty note'}
                    </p>
                  </button>
                );
              })
            )}
          </div>
        </section>

        {/* Right note editor */}
        <section className="lg:col-span-8 bg-white dark:bg-[#141922] border border-slate-200 dark:border-slate-800 rounded-xl p-6 min-h-[500px] flex flex-col">
          {!activeNote ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-16">
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Select a note or start a fresh page.
              </p>
              <button
                type="button"
                onClick={onCreateNote}
                className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-800 hover:bg-blue-900 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-sm font-medium transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>New note</span>
              </button>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800 flex-wrap">
                <div className="flex items-center gap-3">
                  <select
                    value={activeNote.category}
                    onChange={(e) => onUpdateNote(activeNote.id, { category: e.target.value })}
                    aria-label="Note category"
                    className="bg-slate-50 dark:bg-[#0D1015] border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-700"
                  >
                    {NOTE_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                    {wordCount} {wordCount === 1 ? 'word' : 'words'}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onUpdateNote(activeNote.id, { pinned: !activeNote.pinned })}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                      activeNote.pinned
                        ? 'border-blue-200 bg-blue-50 text-blue-800 dark:border-blue-800 dark:bg-blue-950/40 dark:text-blue-300'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    <Pin className="w-3.5 h-3.5" />
                    <span>{activeNote.pinned ? 'Pinned' : 'Pin'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteNote(activeNote.id)}
                    aria-label="Delete note"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:text-red-700 dark:hover:text-red-400 hover:border-red-200 dark:hover:border-red-900 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>

              <input
                type="text"
                value={activeNote.title}
                onChange={(e) => onUpdateNote(activeNote.id, { title: e.target.value })}
                placeholder="Note title..."
                aria-label="Note title"
                className="mt-5 text-xl font-semibold tracking-tight text-slate-900 dark:text-slate-50 bg-transparent focus:outline-none placeholder:text-slate-400"
              />

              <textarea
                value={activeNote.body}
                onChange={(e) => onUpdateNote(activeNote.id, { body: e.target.value })}
                placeholder="Write anything on your mind..."
                aria-label="Note content"
                className="mt-4 flex-1 min-h-[340px] resize-none bg-transparent text-[15px] leading-relaxed text-slate-700 dark:text-slate-300 placeholder:text-slate-400 focus:outline-none"
              />
            </>
          )}
        </section>
      </div>
    </div>
  );
}
