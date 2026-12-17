'use client';
import { useSettings } from '@/components/Providers';

export default function Settings() {
  const { lang, setLang, font, setFont } = useSettings();
  const ar = lang === 'ar';
  return (
    <main className="reading">
      <div className="rise">
        <p className="eyebrow">{ar ? 'تفضيلاتك محفوظة على الجهاز ده' : 'Saved on this device'}</p>
        <h1 className="large-title">{ar ? 'الإعدادات' : 'Settings'}</h1>
      </div>
      <div className="list" style={{ marginTop: 22 }}>
        <div className="list-row">
          <span className="row-main">
            <span className="row-title">{ar ? 'اللغة' : 'Language'}</span>
            <span className="row-sub">{ar ? 'لغة الواجهة، الشرح نفسه بالعربي' : 'Interface language; explanations stay in Arabic'}</span>
          </span>
          <span style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button className={lang === 'ar' ? 'btn' : 'btn tinted'} onClick={() => setLang('ar')}>العربية</button>
            <button className={lang === 'en' ? 'btn' : 'btn tinted'} onClick={() => setLang('en')}>English</button>
          </span>
        </div>
        <div className="list-row">
          <span className="row-main">
            <span className="row-title">{ar ? 'حجم الخط' : 'Font size'}</span>
            <span className="row-sub">{ar ? 'كبّر أو صغّر خط القراءة' : 'Make reading text bigger or smaller'}</span>
          </span>
          <span style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <button className="btn tinted" aria-label="Decrease font" onClick={() => setFont(font - .05)}>A−</button>
            <span className="headline" style={{ minWidth: 52, textAlign: 'center' }}>{Math.round(font * 100)}%</span>
            <button className="btn tinted" aria-label="Increase font" onClick={() => setFont(font + .05)}>A+</button>
            <button className="btn plain" onClick={() => setFont(1)}>{ar ? 'إعادة ضبط' : 'Reset'}</button>
          </span>
        </div>
      </div>
      <p className="footnote" style={{ marginTop: 16, lineHeight: 1.8 }}>
        {ar
          ? 'المظهر الفاتح والداكن بيتبع إعدادات جهازك تلقائيًا، عشان عينك ترتاح في أي وقت.'
          : 'Light and dark appearance follows your device automatically, for comfortable reading any time.'}
      </p>
    </main>
  );
}
