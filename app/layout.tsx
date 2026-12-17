import './globals.css';
import Providers from '@/components/Providers';
import Nav from '@/components/Nav';

export const metadata = {
  title: 'منهج الجامعة',
  description: 'شرح مفصّل بالعربي، فيديوهات لكل درس، ملفات PDF معاد عملها بواجهة قراءة مريحة، واختبارات لست مواد جامعية',
};
export const viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover' as const,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f2f2f7' },
    { media: '(prefers-color-scheme: dark)', color: '#000000' },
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
  var bg=d?'#000000':'#f2f2f7';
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
          <Nav />
          <div className="wrap">{children}</div>
        </Providers>
      </body>
    </html>
  );
}
