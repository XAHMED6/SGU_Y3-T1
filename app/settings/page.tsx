'use client';
import Link from 'next/link';
import { useSettings, type ThemePref } from '@/components/Providers';

export default function Settings() {
  const { lang, setLang, font, setFont, theme, setTheme } = useSettings();
  const ar = lang === 'ar';
  const appearances: { value: ThemePref; label: string }[] = [
    { value: 'light', label: ar ? 'فاتح' : 'Light' },
    { value: 'dark', label: ar ? 'داكن' : 'Dark' },
    { value: 'system', label: ar ? 'حسب الجهاز' : 'System' },
  ];
  return (
    <main className="page-narrow" style={{ paddingTop: 44 }}>
      <Link href="/#subjects" className="back-corner" style={{ position: 'static' }}>
        {ar ? 'كل المواد' : 'All subjects'}
      </Link>
      <h1 className="subject-title" style={{ color: 'var(--text)', marginTop: 14 }}>
        {ar ? 'الإعدادات' : 'Settings'}
      </h1>
      <p className="subject-sub">
        {ar ? 'تفضيلاتك محفوظة على الجهاز ده وبتتطبق فورًا.' : 'Your preferences are saved on this device and apply immediately.'}
      </p>

      <div style={{ marginTop: 20 }}>
        <div className="setting-row">
          <div>
            <h3>{ar ? 'المظهر' : 'Appearance'}</h3>
            <p>{ar ? 'فاتح أو داكن، أو يتبع إعدادات جهازك' : 'Light, dark, or follow your device'}</p>
          </div>
          <span className="segmented" role="group" aria-label={ar ? 'المظهر' : 'Appearance'}>
            {appearances.map(({ value, label }) => (
              <button key={value} type="button" className={theme === value ? 'active' : ''}
                aria-pressed={theme === value} onClick={() => setTheme(value)}>{label}</button>
            ))}
          </span>
        </div>

        <div className="setting-row">
          <div>
            <h3>{ar ? 'اللغة' : 'Language'}</h3>
            <p>{ar ? 'لغة الواجهة، الشرح نفسه بالعربي' : 'Interface language; explanations stay in Arabic'}</p>
          </div>
          <span className="segmented" role="group" aria-label={ar ? 'اللغة' : 'Language'}>
            <button type="button" className={lang === 'ar' ? 'active' : ''}
              aria-pressed={lang === 'ar'} onClick={() => setLang('ar')}>العربية</button>
            <button type="button" className={lang === 'en' ? 'active' : ''}
              aria-pressed={lang === 'en'} onClick={() => setLang('en')}>English</button>
          </span>
        </div>

        <div className="setting-row">
          <div>
            <h3>{ar ? 'حجم الخط' : 'Font size'}</h3>
            <p>{ar ? 'كبّر أو صغّر خط القراءة' : 'Make reading text bigger or smaller'}</p>
          </div>
          <span style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <button type="button" className="btn tinted" aria-label="Decrease font"
              onClick={() => setFont(font - .05)}>A−</button>
            <span className="row-value" style={{ minWidth: 52, textAlign: 'center' }}>
              {Math.round(font * 100)}%
            </span>
            <button type="button" className="btn tinted" aria-label="Increase font"
              onClick={() => setFont(font + .05)}>A+</button>
            <button type="button" className="btn plain" onClick={() => setFont(1)}>
              {ar ? 'إعادة ضبط' : 'Reset'}
            </button>
          </span>
        </div>
      </div>

      <nav style={{ marginTop: 36, display: 'flex', gap: 26, flexWrap: 'wrap' }} aria-label="روابط">
        <Link href="/#subjects" style={{ fontWeight: 700, textDecoration: 'none' }}>{ar ? 'المواد' : 'Subjects'}</Link>
        <Link href="/exams" style={{ fontWeight: 700, textDecoration: 'none' }}>{ar ? 'الاختبارات' : 'Exams'}</Link>
        <Link href="/" style={{ fontWeight: 700, textDecoration: 'none' }}>{ar ? 'الرئيسية' : 'Home'}</Link>
      </nav>
    </main>
  );
}
