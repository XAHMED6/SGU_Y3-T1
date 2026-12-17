/* Inline SVG icons (SF-Symbols-like stroke style; no emoji, no external assets). */
type P = { size?: number; className?: string };
const base = (size: number) => ({
  width: size, height: size, viewBox: '0 0 24 24', fill: 'none',
  stroke: 'currentColor', strokeWidth: 1.9, strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const, 'aria-hidden': true, focusable: false,
});
export const IconHome = ({ size = 24 }: P) => (
  <svg {...base(size)}><path d="M3 10.5 12 3l9 7.5" /><path d="M5.5 9.5V21h13V9.5" /><path d="M9.5 21v-6h5v6" /></svg>);
export const IconBook = ({ size = 24 }: P) => (
  <svg {...base(size)}><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V4a1 1 0 0 0-1-1H6.5A2.5 2.5 0 0 0 4 5.5v14Z" /><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5" /></svg>);
export const IconPlay = ({ size = 24 }: P) => (
  <svg {...base(size)}><circle cx="12" cy="12" r="9" /><path d="M10 8.5v7l6-3.5-6-3.5Z" fill="currentColor" stroke="none" /></svg>);
export const IconDoc = ({ size = 24 }: P) => (
  <svg {...base(size)}><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z" /><path d="M14 3v5h5" /><path d="M9 13h6M9 17h6" /></svg>);
export const IconPencil = ({ size = 24 }: P) => (
  <svg {...base(size)}><path d="M17 3a2.8 2.8 0 1 1 4 4L8 20l-5 1 1-5L17 3Z" /></svg>);
export const IconGear = ({ size = 24 }: P) => (
  <svg {...base(size)}><circle cx="12" cy="12" r="3.2" /><path d="M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3M5.5 5.5l2.1 2.1M16.4 16.4l2.1 2.1M18.5 5.5l-2.1 2.1M7.6 16.4l-2.1 2.1" /></svg>);
export const IconSearch = ({ size = 20 }: P) => (
  <svg {...base(size)}><circle cx="11" cy="11" r="7" /><path d="m20.5 20.5-4.6-4.6" /></svg>);
export const IconChevron = ({ size = 18 }: P) => (
  <svg {...base(size)}><path d="m9 5 7 7-7 7" /></svg>);
export const IconCap = ({ size = 24 }: P) => (
  <svg {...base(size)}><path d="m12 4 10 4.5L12 13 2 8.5 12 4Z" /><path d="M6 10.8V16c0 1.7 2.7 3 6 3s6-1.3 6-3v-5.2" /><path d="M22 8.5V15" /></svg>);
export const IconFlask = ({ size = 24 }: P) => (
  <svg {...base(size)}><path d="M10 3h4M10.5 3v5.2L5 18a2 2 0 0 0 1.8 3h10.4A2 2 0 0 0 19 18l-5.5-9.8V3" /><path d="M7.5 14h9" /></svg>);
export const IconStar = ({ size = 24 }: P) => (
  <svg {...base(size)}><path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.5 9.7l5.9-.9L12 3.5Z" /></svg>);
export const IconHeadphones = ({ size = 24 }: P) => (
  <svg {...base(size)}><path d="M4 15v-3a8 8 0 0 1 16 0v3" /><rect x="3" y="14" width="4.5" height="7" rx="2" /><rect x="16.5" y="14" width="4.5" height="7" rx="2" /></svg>);
export const IconCheck = ({ size = 24 }: P) => (
  <svg {...base(size)}><circle cx="12" cy="12" r="9" /><path d="m8.5 12.5 2.5 2.5 4.5-5.5" /></svg>);
export const IconCpu = ({ size = 28 }: P) => (
  <svg {...base(size)}><rect x="6" y="6" width="12" height="12" rx="2" /><rect x="10" y="10" width="4" height="4" /><path d="M9 6V3M15 6V3M9 21v-3M15 21v-3M6 9H3M6 15H3M21 9h-3M21 15h-3" /></svg>);
export const IconBrain = ({ size = 28 }: P) => (
  <svg {...base(size)}><circle cx="12" cy="12" r="3" /><circle cx="5" cy="6" r="2" /><circle cx="19" cy="6" r="2" /><circle cx="5" cy="18" r="2" /><circle cx="19" cy="18" r="2" /><path d="m6.5 7.5 3 3M17.5 7.5l-3 3M6.5 16.5l3-3M17.5 16.5l-3-3" /></svg>);
export const IconPhone = ({ size = 28 }: P) => (
  <svg {...base(size)}><rect x="7" y="2.5" width="10" height="19" rx="2.5" /><path d="M11 18.5h2" /></svg>);
export const IconLayers = ({ size = 28 }: P) => (
  <svg {...base(size)}><path d="m12 3 9 4.5-9 4.5-9-4.5L12 3Z" /><path d="m3 12.5 9 4.5 9-4.5" /><path d="m3 17 9 4.5 9-4.5" /></svg>);
export const IconBraces = ({ size = 28 }: P) => (
  <svg {...base(size)}><path d="M8 4c-2 0-3 1-3 3v3c0 1.2-.8 2-2 2 1.2 0 2 .8 2 2v3c0 2 1 3 3 3M16 4c2 0 3 1 3 3v3c0 1.2.8 2 2 2-1.2 0-2 .8-2 2v3c0 2-1 3-3 3" /></svg>);
export const IconChip = IconCpu;
export const SUBJECT_ICONS: Record<string, (p: P) => React.ReactNode> = {
  cs301: IconCpu, cs302: IconBrain, cs303: IconPhone,
  cs304: IconLayers, cs412: IconBraces, it312: IconChip,
};
