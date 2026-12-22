import { useState, type FormEvent } from 'react';
import { ExternalLink, Search, Trash2, X } from 'lucide-react';
import type { BookmarkItem } from '../types';
import { extractHostname, sanitizeExternalUrl } from '../data/store';

interface BookmarksViewProps {
  bookmarks: BookmarkItem[];
  composerOpen: boolean;
  onCloseComposer: () => void;
  onAddBookmark: (payload: { title: string; url: string; category: string; note: string }) => void;
  onDeleteBookmark: (id: string) => void;
}

const BOOKMARK_CATEGORIES = ['Work', 'Planning', 'Reference', 'Reading', 'Tools'];

export function BookmarksView({
  bookmarks,
  composerOpen,
  onCloseComposer,
  onAddBookmark,
  onDeleteBookmark,
}: BookmarksViewProps) {
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [category, setCategory] = useState('Work');
  const [note, setNote] = useState('');
  const [urlError, setUrlError] = useState('');

  const categories = ['All', ...Array.from(new Set([...BOOKMARK_CATEGORIES, ...bookmarks.map((b) => b.category)]))];

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const safeUrl = sanitizeExternalUrl(url);
    if (!safeUrl) {
      setUrlError('Enter a valid web address (e.g., https://example.com).');
      return;
    }
    const trimmedTitle = title.trim() || extractHostname(safeUrl);
    onAddBookmark({
      title: trimmedTitle,
      url: safeUrl,
      category,
      note: note.trim(),
    });
    setTitle('');
    setUrl('');
    setNote('');
    setUrlError('');
    onCloseComposer();
  };

  const filtered = bookmarks.filter((bm) => {
    if (categoryFilter !== 'All' && bm.category !== categoryFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        bm.title.toLowerCase().includes(q) ||
        bm.url.toLowerCase().includes(q) ||
        bm.note.toLowerCase().includes(q) ||
        bm.category.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
          Bookmarks
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400 font-mono tabular-nums">
          {bookmarks.length} saved {bookmarks.length === 1 ? 'link' : 'links'}
        </p>
      </div>

      {composerOpen && (
        <form
          onSubmit={handleSubmit}
          className="bg-white dark:bg-[#141922] border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4"
        >
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Save a link</h2>
            <button
              type="button"
              onClick={onCloseComposer}
              aria-label="Close bookmark form"
              className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-md cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block">
              <span className="block text-xs text-slate-500 dark:text-slate-400 mb-1">URL</span>
              <input
                type="text"
                autoFocus
                value={url}
                onChange={(e) => {
                  setUrl(e.target.value);
                  setUrlError('');
                }}
                placeholder="https://example.com"
                className="w-full bg-slate-50 dark:bg-[#0D1015] border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2 text-sm font-mono text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
              {urlError && <p className="mt-1 text-xs text-red-700 dark:text-red-400">{urlError}</p>}
            </label>

            <label className="block">
              <span className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Title</span>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Site name"
                className="w-full bg-slate-50 dark:bg-[#0D1015] border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="block">
              <span className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Category</span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-slate-50 dark:bg-[#0D1015] border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-700"
              >
                {BOOKMARK_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </label>

            <label className="block sm:col-span-2">
              <span className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Short note (optional)</span>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Why you keep this link handy"
                className="w-full bg-slate-50 dark:bg-[#0D1015] border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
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
              disabled={!url.trim()}
              className="px-4 py-2 rounded-lg bg-blue-800 hover:bg-blue-900 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-sm font-medium disabled:opacity-40 transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              Save link
            </button>
          </div>
        </form>
      )}

      {/* Search & filter bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-[#141922] rounded-lg overflow-x-auto max-w-full border border-transparent dark:border-slate-800">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                categoryFilter === cat
                  ? 'bg-white dark:bg-[#1E2532] text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search links..."
            className="w-full bg-white dark:bg-[#141922] border border-slate-200 dark:border-slate-800 rounded-lg pl-9 pr-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-700"
          />
        </div>
      </div>

      {/* Bookmarks grid */}
      {filtered.length === 0 ? (
        <div className="bg-white dark:bg-[#141922] border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            No bookmarks match your filter.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((bm) => {
            const safeHref = sanitizeExternalUrl(bm.url);
            return (
              <article
                key={bm.id}
                className="bg-white dark:bg-[#141922] border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-4 hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {bm.title}
                      </h2>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 font-mono truncate">
                        {extractHostname(bm.url)} · {bm.category}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteBookmark(bm.id)}
                      aria-label={`Delete bookmark "${bm.title}"`}
                      className="p-1.5 text-slate-400 hover:text-red-700 dark:hover:text-red-400 rounded-md transition-colors shrink-0 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {bm.note && (
                    <p className="mt-3 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      {bm.note}
                    </p>
                  )}
                </div>

                {safeHref && (
                  <a
                    href={safeHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-800 dark:text-blue-400 hover:underline self-start"
                  >
                    <span>Open link</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
