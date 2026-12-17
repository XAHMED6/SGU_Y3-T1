'use client';
/* Favorites star + personal notes UI, dressed in the frozen typical style:
   subject-color accents, cream/highlight surfaces, plain text buttons. */
import { useEffect, useRef, useState } from 'react';
import { IconNote, IconStar, IconTrash } from './Icons';
import {
  lessonKey, sectionKey, useFavorites, useNotes,
  type FavItem, type NoteItem,
} from '@/lib/personal';

type Meta = Omit<FavItem, 'key' | 'addedAt'>;
const metaKey = (m: Meta) => (m.sectionIndex != null
  ? sectionKey(m.subjectId, m.lessonIndex, m.sectionIndex)
  : lessonKey(m.subjectId, m.lessonIndex));

/** Star toggle for a lesson or a section. `label` shows text next to it. */
export function FavoriteButton({ meta, label = false }: { meta: Meta; label?: boolean }) {
  const { favorites, toggle } = useFavorites();
  const key = metaKey(meta);
  const is = favorites.some((f) => f.key === key);
  const text = is ? 'في المفضلة' : 'ضيف للمفضلة';
  return (
    <button type="button" className={`fav-btn${is ? ' is-fav' : ''}${label ? ' with-label' : ''}`}
      aria-pressed={is} aria-label={text} title={text}
      onClick={() => toggle({ ...meta, key })}>
      <IconStar size={label ? 19 : 18} filled={is} />
      {label && <span>{text}</span>}
    </button>
  );
}

function NoteTextarea({ meta, rows = 4, autoFocus = false }: {
  meta: Meta; rows?: number; autoFocus?: boolean;
}) {
  const { notes, save, remove } = useNotes();
  const key = metaKey(meta);
  const saved = notes[key] as NoteItem | undefined;
  const [draft, setDraft] = useState<string | null>(null);
  const [justSaved, setJustSaved] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const value = draft ?? saved?.text ?? '';

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const onChange = (v: string) => {
    setDraft(v);
    setJustSaved(false);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      save({ ...meta, key, text: v });
      setJustSaved(true);
    }, 450);
  };
  const flush = () => {
    if (timer.current) clearTimeout(timer.current);
    if (draft != null && draft !== (saved?.text ?? '')) {
      save({ ...meta, key, text: draft });
      setJustSaved(true);
    }
  };

  return (
    <div className="note-editor">
      <textarea className="note-input" rows={rows} value={value} autoFocus={autoFocus}
        placeholder="اكتب ملحوظتك هنا… بتتحفظ لوحدها على الجهاز ده"
        aria-label="ملحوظتي" onChange={(e) => onChange(e.target.value)} onBlur={flush} />
      <div className="note-actions">
        <span className="note-saved" role="status">
          {value.trim()
            ? (justSaved || draft == null ? 'اتحفظت ✓' : 'بيتحفظ…')
            : 'لسه مفيش ملحوظة'}
        </span>
        {saved && (
          <button type="button" className="note-delete"
            onClick={() => { setDraft(''); remove(key); setJustSaved(false); }}>
            <IconTrash size={15} /> امسح الملحوظة
          </button>
        )}
      </div>
    </div>
  );
}

/** Full notes block for the lesson page. */
export function LessonNotes({ meta }: { meta: Meta }) {
  return (
    <section id="notes" className="lecture-section" aria-label="ملاحظاتي">
      <h2>ملاحظاتي</h2>
      <NoteTextarea meta={meta} rows={5} />
    </section>
  );
}

/** Small per-section note: collapsed text button, pale-yellow box when open
    or when a note exists. Sits at the end of the section, quiet by default. */
export function SectionNote({ meta }: { meta: Meta }) {
  const { notes } = useNotes();
  const [open, setOpen] = useState(false);
  const saved = notes[metaKey(meta)] as NoteItem | undefined;
  if (!open && !saved) {
    return (
      <button type="button" className="section-note-btn" onClick={() => setOpen(true)}>
        <IconNote size={15} /> ضيف ملحوظة على القسم ده
      </button>
    );
  }
  return (
    <div className="section-note">
      <span className="section-note-head"><IconNote size={15} /> ملحوظتي على القسم ده</span>
      <NoteTextarea meta={meta} rows={3} autoFocus={open && !saved} />
    </div>
  );
}
