'use client';
import { useSettings, type ThemePref } from '@/components/Providers';
import { IconAppearance, IconGlobe, IconMoon, IconSun, IconType } from '@/components/Icons';

export default function Settings() {
  const { lang, setLang, font, setFont, theme, setTheme } = useSettings();
  const ar = lang === 'ar';
  const appearances: { value: ThemePref; label: string; Icon: typeof IconSun }[] = [
    { value: 'light', label: ar ? 'فاتح' : 'Light', Icon: IconSun },
    { value: 'dark', label: ar ? 'داكن' : 'Dark', Icon: IconMoon },
    { value: 'system', label: ar ? 'حسب الجهاز' : 'System', Icon: IconAppearance },
  ];
  return (
    <main className="reading">
      <div className="rise">
        <p className="eyebrow">{ar ? 'تفضيلاتك محفوظة على الجهاز ده' : 'Saved on this device'}</p>
        <h1 className="large-title">{ar ? 'الإعدادات' : 'Settings'}</h1>
      </div>
      <div className="list" style={{ marginTop: 22 }}>
        <div className="list-row appearance-row">
          <span className="icon-square" style={{ background: 'linear-gradient(150deg,#636366,#1c1c1e)' }} aria-hidden><IconAppearance size={18} /></span>
          <span className="row-main">
            <span className="row-title">{ar ? 'المظهر' : 'Appearance'}</span>
            <span className="row-sub">
              {ar ? 'فاتح أو داكن، أو يتبع إعدادات جهازك' : 'Light, dark, or follow your device'}
            </span>
          </span>
          <span className="segmented" role="group" aria-label={ar ? 'المظهر' : 'Appearance'}>
            {appearances.map(({ value, label, Icon }) => (
              <button
                key={value}
                type="button"
                className={theme === value ? 'active' : ''}
                aria-pressed={theme === value}
                onClick={() => setTheme(value)}
              >
                <Icon size={18} />{label}
              </button>
            ))}
          </span>
        </div>
        <div className="list-row appearance-row">
          <span className="icon-square" style={{ background: '#007aff' }} aria-hidden><IconGlobe size={18} /></span>
          <span className="row-main">
            <span className="row-title">{ar ? 'اللغة' : 'Language'}</span>
            <span className="row-sub">{ar ? 'لغة الواجهة، الشرح نفسه بالعربي' : 'Interface language; explanations stay in Arabic'}</span>
          </span>
          <span style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button className={lang === 'ar' ? 'btn' : 'btn tinted'} onClick={() => setLang('ar')}>العربية</button>
            <button className={lang === 'en' ? 'btn' : 'btn tinted'} onClick={() => setLang('en')}>English</button>
          </span>
        </div>
        <div className="list-row appearance-row">
          <span className="icon-square" style={{ background: '#ff9500' }} aria-hidden><IconType size={18} /></span>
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
          ? 'اختيار المظهر بيتحفظ على الجهاز ده وبيتطبق على الموقع كله فورًا. وفي زرار سريع فوق للتبديل بين الفاتح والداكن في أي وقت.'
          : 'Your appearance choice is saved on this device and applies across the whole site immediately. There is also a quick toggle at the top to switch between light and dark any time.'}
      </p>
    </main>
  );
}
