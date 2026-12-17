import './globals.css'; import Providers from '@/components/Providers'; import Nav from '@/components/Nav';
export const metadata={title:'منهج الجامعة',description:'شرح مفصّل بالعربي، فيديوهات، ملفات PDF معاد عملها، واختبارات لست مواد جامعية'};
export default function RootLayout({children}:{children:React.ReactNode}){
  return <html lang="ar" dir="rtl"><body><Providers><div className="wrap"><Nav/>{children}</div></Providers></body></html>;
}
