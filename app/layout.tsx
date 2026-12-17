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
    { media: '(prefers-color-scheme: light)', color: '#f5f5f7' },
    { media: '(prefers-color-scheme: dark)', color: '#17181d' },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body>
        <Providers>
          <div className="wrap">
            <Nav />
            {children}
          </div>
        </Providers>
      </body>
    </html>
  );
}
