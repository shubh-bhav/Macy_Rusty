import { Plus, Trash2 } from 'lucide-react';
import type { NoteItem } from '../../types/desktop';

interface NotesWindowProps {
  notes: NoteItem[];
  activeNoteId: string;
  onSelectNote: (id: string) => void;
  onUpdateNote: (id: string, patch: Partial<Pick<NoteItem, 'title' | 'body'>>) => void;
  onAddNote: () => void;
  onDeleteNote: (id: string) => void;
}

export function NotesWindow({
  notes,
  activeNoteId,
  onSelectNote,
  onUpdateNote,
  onAddNote,
  onDeleteNote,
}: NotesWindowProps) {
  const activeNote = notes.find((n) => n.id === activeNoteId) ?? notes[0] ?? null;

  return (
    <div className="flex h-full min-h-[340px] flex-col sm:flex-row">
      <aside className="flex shrink-0 flex-col border-b border-slate-900/8 sm:w-48 sm:border-r sm:border-b-0 dark:border-white/10">
        <div className="flex items-center justify-between border-b border-slate-900/8 px-3 py-2 dark:border-white/10">
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Notes ({notes.length})
          </span>
          <button
            type="button"
            onClick={onAddNote}
            aria-label="Create new note"
            className="rounded-md p-1 text-slate-600 transition-colors hover:bg-slate-900/8 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
        <div className="desktop-scroll flex flex-row gap-1 overflow-x-auto p-2 sm:flex-1 sm:flex-col sm:overflow-y-auto">
          {notes.map((note) => {
            const selected = activeNote?.id === note.id;
            return (
              <button
                key={note.id}
                type="button"
                onClick={() => onSelectNote(note.id)}
                className={`min-w-[140px] rounded-lg px-2.5 py-2 text-left transition-colors sm:min-w-0 ${
                  selected
                    ? 'bg-blue-600/12 text-slate-900 dark:bg-blue-500/20 dark:text-slate-50'
                    : 'hover:bg-slate-900/5 dark:hover:bg-white/6'
                }`}
              >
                <p className="truncate text-xs font-medium">
                  {note.title.trim() || 'Untitled note'}
                </p>
                <p className="mt-0.5 text-[10px] text-slate-500 dark:text-slate-400">
                  {note.updatedAt}
                </p>
              </button>
            );
          })}
        </div>
      </aside>

      <div className="flex flex-1 flex-col p-4">
        {activeNote ? (
          <>
            <div className="mb-3 flex items-center justify-between gap-2">
              <input
                type="text"
                value={activeNote.title}
                onChange={(e) => onUpdateNote(activeNote.id, { title: e.target.value })}
                aria-label="Note title"
                placeholder="Note title..."
                className="w-full bg-transparent font-[family-name:var(--font-display)] text-base font-semibold text-slate-900 focus:outline-none dark:text-slate-50"
              />
              {notes.length > 1 && (
                <button
                  type="button"
                  onClick={() => onDeleteNote(activeNote.id)}
                  aria-label="Delete current note"
                  className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-rose-500/10 hover:text-rose-600 dark:hover:text-rose-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
            <textarea
              value={activeNote.body}
              onChange={(e) => onUpdateNote(activeNote.id, { body: e.target.value })}
              aria-label="Note contents"
              placeholder="Write your ideas here — saved automatically in this browser..."
              className="desktop-scroll flex-1 resize-none bg-transparent text-sm leading-relaxed text-slate-700 placeholder:text-slate-400 focus:outline-none dark:text-slate-200"
            />
          </>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center text-center">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
              No notes yet
            </p>
            <button
              type="button"
              onClick={onAddNote}
              className="mt-3 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-blue-700"
            >
              Create first note
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
