'use client';
/* ملاحظاتي — every personal note (per lesson / per section), grouped by
   subject, editable in place, pale-yellow note surface. localStorage. */
import Link from 'next/link';
import { useState } from 'react';
import { IconTrash } from '@/components/Icons';
import { favHref, useNotes, type NoteItem } from '@/lib/personal';
import { arNum } from '@/lib/arnum';

function NoteCard({ note }: { note: NoteItem }) {
  const { save, remove } = useNotes();
  const [draft, setDraft] = useState<string | null>(null);
  const value = draft ?? note.text;
  const dirty = draft != null && draft !== note.text;
  return (
    <article className="note-card" style={{ ['--subj' as any]: note.color }}>
      <div className="note-card-head">
        <Link className="note-card-title" href={favHref(note)}>
          {note.sectionTitle ?? note.lessonTitle}
        </Link>
        <span className="row-meta">
          {note.sectionIndex != null ? `قسم شرح · ${note.lessonTitle}` : 'محاضرة كاملة'}
        </span>
      </div>
      <textarea className="note-input" rows={Math.min(6, Math.max(2, value.split('\n').length + 1))}
        value={value} aria-label="نص الملحوظة" onChange={(e) => setDraft(e.target.value)} />
      <div className="note-actions">
        <span className="note-saved" role="status">
          {dirty ? 'في تعديل لسه ما اتحفظش' : 'اتحفظت ✓'}
        </span>
        <span style={{ display: 'inline-flex', gap: 14, alignItems: 'center' }}>
          {dirty && (
            <button type="button" className="btn gold note-save-btn"
              onClick={() => { save({ ...note, text: value }); setDraft(null); }}>
              احفظ
            </button>
          )}
          <button type="button" className="note-delete" onClick={() => remove(note.key)}>
            <IconTrash size={15} /> امسح
          </button>
        </span>
      </div>
    </article>
  );
}

export default function NotesPage() {
  const { notes } = useNotes();
  const list = Object.values(notes).sort((a, b) => b.updatedAt - a.updatedAt);
  const groups = new Map<string, NoteItem[]>();
  for (const n of list) {
    const arr = groups.get(n.subjectId) ?? [];
    arr.push(n);
    groups.set(n.subjectId, arr);
  }

  return (
    <main className="page-narrow subject-top" style={{ ['--subj' as any]: '#f2b63c' }}>
      <Link href="/#subjects" className="back-corner">كل المواد</Link>
      <header className="subject-head">
        <h1 className="subject-title" style={{ color: 'var(--text)' }}>ملاحظاتي</h1>
        <p className="subject-sub">
          {list.length
            ? `عندك ${arNum(list.length)} ملحوظة محفوظة على الجهاز ده.`
            : 'ملاحظاتك على المحاضرات والأقسام هتتجمع هنا.'}
        </p>
      </header>

      {list.length === 0 ? (
        <div className="empty-state">
          <p><strong>لسه ما كتبتش ملاحظات</strong></p>
          <p>افتح أي محاضرة واكتب في «ملاحظاتي» تحت، أو ضيف ملحوظة على قسم شرح معيّن، وهتلاقيها هنا.</p>
          <p style={{ marginTop: 16 }}>
            <Link className="btn gold" href="/#subjects">افتح المواد</Link>
          </p>
        </div>
      ) : (
        [...groups.values()].map((items) => (
          <section key={items[0].subjectId} aria-label={items[0].subjectTitle}>
            <h2 className="rows-head" style={{ color: items[0].color }}>{items[0].subjectTitle}</h2>
            {items.map((n) => <NoteCard key={n.key} note={n} />)}
          </section>
        ))
      )}

      <nav className="personal-links" aria-label="روابط">
        <Link href="/search">ابحث في المنهج</Link>
        <Link href="/favorites">المفضلة</Link>
      </nav>
    </main>
  );
}
