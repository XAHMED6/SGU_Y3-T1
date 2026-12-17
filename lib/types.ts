export interface SectionPara { kind: '' | 'trap' | 'example' | 'note'; text: string }
export interface SectionTable { head: string[]; rows: string[][] }
export interface Section {
  title: string; titleEn?: string; bodyAr: string; bodyEn?: string; points?: string[];
  paras?: SectionPara[]; diagramAfter?: number; table?: SectionTable | null; enrichment?: string | null;
}
export interface LabGuide {
  goal: string; tools: string; output: string; codeAt: number;
  code: string; codeExplain: string; errors: string;
}
export interface ImportantQ { q: string; a: string }
export interface QuizQ { q: string; options: string[]; answer: number; why?: string }
export interface Lesson {
  index: number; titleAr: string; titleEn: string; kind: 'lecture' | 'lab';
  sections: Section[]; lab?: LabGuide | null; important: ImportantQ[]; quiz: QuizQ[]; files: {label:string;dest:string}[];
}
export interface Subject {
  id: string; code: string; titleAr: string; titleEn: string; color: string; color2: string; icon: string;
  lectures: Lesson[];
}
export interface VideoInfo { url: string; title: string; channel: string; verified?: boolean }
export interface SubjectVideos {
  playlist: VideoInfo | null;
  lessons: { index: number; title: string; video: VideoInfo | null; fallback: 'playlist' | 'search' | null; searchUrl?: string }[];
}
export type YoutubeData = Record<string, SubjectVideos>;
