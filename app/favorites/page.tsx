'use client';
/* المفضلة — saved lessons/sections grouped by subject, arrow rows like
   the chapter list, star button to remove. localStorage only. */
import Link from 'next/link';
import { IconStar } from '@/components/Icons';
import { favHref, useFavorites, type FavItem } from '@/lib/personal';
import { arNum } from '@/lib/arnum';

export default function FavoritesPage() {
  const { favorites, remove } = useFavorites();
  const groups = new Map<string, FavItem[]>();
  for (const f of favorites) {
    const arr = groups.get(f.subjectId) ?? [];
    arr.push(f);
    groups.set(f.subjectId, arr);
  }

  return (
    <main className="page-narrow subject-top" style={{ ['--subj' as any]: '#f2b63c' }}>
      <Link href="/#subjects" className="back-corner">كل المواد</Link>
      <header className="subject-head">
        <h1 className="subject-title" style={{ color: 'var(--text)' }}>المفضلة</h1>
        <p className="subject-sub">
          {favorites.length
            ? `عندك ${arNum(favorites.length)} حاجة محفوظة هنا، على الجهاز ده.`
            : 'المحاضرات والأقسام اللي تعلّم عليها بنجمة هتتجمع هنا.'}
        </p>
      </header>

      {favorites.length === 0 ? (
        <div className="empty-state">
          <p><strong>لسه مفيش حاجة في المفضلة</strong></p>
          <p>افتح أي محاضرة ودوس النجمة اللي جنب عنوانها، أو علّم على قسم شرح معيّن، وهتلاقيه هنا على طول.</p>
          <p style={{ marginTop: 16 }}>
            <Link className="btn gold" href="/#subjects">افتح المواد</Link>
          </p>
        </div>
      ) : (
        [...groups.values()].map((items) => (
          <section key={items[0].subjectId} aria-label={items[0].subjectTitle}>
            <h2 className="rows-head" style={{ color: items[0].color }}>{items[0].subjectTitle}</h2>
            {items.map((f, i) => (
              <div key={f.key} className="fav-row" style={{ ['--subj' as any]: f.color }}>
                <Link className="plain-row" style={{ ['--i' as any]: Math.min(i, 12) }} href={favHref(f)}>
                  <span className="row-main">
                    <span className="row-name">{f.sectionTitle ?? f.lessonTitle}</span>
                    <span className="row-sub">
                      {f.sectionIndex != null ? `قسم شرح · ${f.lessonTitle}` : 'محاضرة كاملة'}
                    </span>
                  </span>
                </Link>
                <button type="button" className="fav-btn is-fav" aria-label="شيل من المفضلة"
                  title="شيل من المفضلة" onClick={() => remove(f.key)}>
                  <IconStar size={18} filled />
                </button>
              </div>
            ))}
          </section>
        ))
      )}

      <nav className="personal-links" aria-label="روابط">
        <Link href="/search">ابحث في المنهج</Link>
        <Link href="/notes">ملاحظاتي</Link>
      </nav>
    </main>
  );
}
