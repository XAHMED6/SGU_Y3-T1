import HomeClient from '@/components/HomeClient';
import { subjects } from '@/lib/content';

export default function Home() {
  return (
    <HomeClient subjects={subjects.map(s => ({
      id: s.id, titleAr: s.titleAr, titleEn: s.titleEn, color: s.color,
    }))} />
  );
}
