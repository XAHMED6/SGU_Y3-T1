'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSettings } from './Providers';
import { IconBook, IconGear, IconHome, IconPencil } from './Icons';

export default function Nav() {
  const path = usePathname();
  const { lang } = useSettings();
  const ar = lang === 'ar';
  const tabs = [
    { href: '/', Icon: IconHome, label: ar ? 'الرئيسية' : 'Home' },
    { href: '/exams', Icon: IconPencil, label: ar ? 'الاختبارات' : 'Exams' },
    { href: '/settings', Icon: IconGear, label: ar ? 'الإعدادات' : 'Settings' },
  ];
  const isActive = (href: string) => path === href || (href !== '/' && path.startsWith(href));
  return (
    <>
      <header className="topbar glass">
        <Link href="/" className="brand">
          <span className="brand-mark" aria-hidden><IconBook size={20} /></span>
          {ar ? 'منهج الجامعة' : 'University Curriculum'}
        </Link>
        <span className="top-meta">6 {ar ? 'مواد' : 'subjects'} · 53 {ar ? 'محاضرة ولاب' : 'lessons'}</span>
        <nav className="top-links" aria-label="Main">
          {tabs.map(({ href, Icon, label }) => (
            <Link key={href} href={href} className={isActive(href) ? 'active' : ''}>
              <Icon size={18} />{label}
            </Link>
          ))}
        </nav>
      </header>
      <nav className="tabbar glass" aria-label="Main">
        {tabs.map(({ href, Icon, label }) => (
          <Link key={href} href={href} className={isActive(href) ? 'active' : ''}>
            <Icon size={23} />{label}
          </Link>
        ))}
      </nav>
    </>
  );
}
