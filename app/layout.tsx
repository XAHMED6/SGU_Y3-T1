import './globals.css';
import Providers from '@/components/Providers';
import Link from 'next/link';
import { IconGear, IconNote, IconSearch, IconStar } from '@/components/Icons';

export const metadata = {
  title: 'شرح منهج الجامعة في 7 أيام',
  description: 'شرح مفصّل بالعربي، فيديوهات لكل درس، ملفات PDF معاد عملها بواجهة قراءة مريحة، واختبارات لست مواد جامعية',
};
export const viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover' as const,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f7f3ea' },
    { media: '(prefers-color-scheme: dark)', color: '#241a12' },
  ],
};

// Runs before first paint: applies the saved appearance (فاتح/داكن/حسب الجهاز)
// so there is never a flash of the wrong theme, on localhost or GitHub Pages.
const themeInit = `(function(){try{
  var p=localStorage.getItem('manhaj-theme');
  if(p!=='light'&&p!=='dark'&&p!=='system')p='system';
  var d=p==='dark'||(p==='system'&&window.matchMedia('(prefers-color-scheme: dark)').matches);
  var r=document.documentElement;
  r.dataset.theme=d?'dark':'light';
  r.dataset.themePref=p;
  r.style.colorScheme=d?'dark':'light';
  var bg=d?'#241a12':'#f7f3ea';
  var metas=document.querySelectorAll('meta[name="theme-color"]');
  for(var i=0;i<metas.length;i++)metas[i].content=bg;
}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
      </head>
      <body>
        <Providers>
          {children}
          <nav className="corner-tools" aria-label="أدوات">
            <Link href="/settings" className="corner-settings" aria-label="الإعدادات" title="الإعدادات">
              <IconGear size={19} />
            </Link>
            <Link href="/search" className="corner-settings" aria-label="ابحث في المنهج" title="ابحث في المنهج">
              <IconSearch size={18} />
            </Link>
            <Link href="/favorites" className="corner-settings" aria-label="المفضلة" title="المفضلة">
              <IconStar size={18} />
            </Link>
            <Link href="/notes" className="corner-settings" aria-label="ملاحظاتي" title="ملاحظاتي">
              <IconNote size={18} />
            </Link>
          </nav>
        </Providers>
      </body>
    </html>
  );
}
