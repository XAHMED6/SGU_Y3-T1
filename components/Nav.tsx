'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useSettings } from './Providers';
import {
  IconBook, IconGear, IconHome, IconLibrary, IconMoon, IconPencil, IconSun,
} from './Icons';

export default function Nav() {
  const path = usePathname();
  const { lang, resolvedTheme, toggleTheme } = useSettings();
  const ar = lang === 'ar';
  const [scrolled, setScrolled] = useState(false);
  const [hash, setHash] = useState('');

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 44);
    const onHash = () => setHash(window.location.hash);
    onScroll(); onHash();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('hashchange', onHash);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('hashchange', onHash);
    };
  }, [path]);

  const tabs = [
    { href: '/', Icon: IconHome, label: ar ? 'الرئيسية' : 'Home',
      active: path === '/' && hash !== '#subjects' },
    { href: '/#subjects', Icon: IconLibrary, label: ar ? 'المواد' : 'Subjects',
      active: (path === '/' && hash === '#subjects') || path.startsWith('/subjects') || path.startsWith('/read') },
    { href: '/exams', Icon: IconPencil, label: ar ? 'الاختبارات' : 'Exams',
      active: path.startsWith('/exams') },
    { href: '/settings', Icon: IconGear, label: ar ? 'الإعدادات' : 'Settings',
      active: path.startsWith('/settings') },
  ];
  const navTitle = path === '/' ? (ar ? 'منهج الجامعة' : 'Curriculum')
    : path.startsWith('/exams') ? (ar ? 'الاختبارات' : 'Exams')
    : path.startsWith('/settings') ? (ar ? 'الإعدادات' : 'Settings')
    : path.includes('/lessons/') ? (ar ? 'الدرس' : 'Lesson')
    : (ar ? 'المادة' : 'Subject');

  return (
    <>
      <header className={`nav-bar material${scrolled ? ' scrolled' : ''}`}>
        <div className="nav-inner">
          <Link href="/" className="brand">
            <span className="brand-mark" aria-hidden><IconBook size={19} /></span>
            {ar ? 'منهج الجامعة' : 'University Curriculum'}
          </Link>
          <span className="nav-title" aria-hidden>{navTitle}</span>
          <nav className="top-links" aria-label="Main">
            {tabs.map(({ href, Icon, label, active }) => (
              <Link key={href} href={href} className={active ? 'active' : ''}>
                <Icon size={18} filled={active} />{label}
              </Link>
            ))}
          </nav>
          <button
            type="button"
            className="theme-toggle"
            onClick={toggleTheme}
            aria-label={resolvedTheme === 'dark'
              ? (ar ? 'التبديل للوضع الفاتح' : 'Switch to light mode')
              : (ar ? 'التبديل للوضع الداكن' : 'Switch to dark mode')}
            title={resolvedTheme === 'dark'
              ? (ar ? 'الوضع الفاتح' : 'Light mode')
              : (ar ? 'الوضع الداكن' : 'Dark mode')}
          >
            {resolvedTheme === 'dark' ? <IconSun size={20} /> : <IconMoon size={20} />}
          </button>
        </div>
      </header>
      <nav className="tabbar material" aria-label="Main">
        {tabs.map(({ href, Icon, label, active }) => (
          <Link key={href} href={href} className={active ? 'active' : ''}
            aria-current={active ? 'page' : undefined}>
            <Icon size={25} filled={active} />{label}
          </Link>
        ))}
      </nav>
    </>
  );
}
