/* SF Symbols-style iconography via lucide-react (consistent stroke, rounded caps).
   Same exported names as before so pages keep working; `filled` = selected tab state. */
import {
  AudioLines, BookOpen, Braces, Brain, ChevronLeft, ChevronRight, CircleCheck,
  CircuitBoard, Contrast, Cpu, FileText, FlaskConical, Globe, GraduationCap,
  Headphones, House, Layers, LibraryBig, ListChecks, Moon, Pause, PencilLine,
  NotebookPen, Play, Search, Settings, SkipBack, SkipForward, Smartphone, Sparkles, Square,
  Star, Sun, Trash2, Trophy, Type, type LucideIcon,
} from 'lucide-react';

type P = { size?: number; className?: string; filled?: boolean };
const wrap = (C: LucideIcon, def = 24) =>
  function Icon({ size = def, className, filled }: P) {
    return (
      <C size={size} strokeWidth={filled ? 2.1 : 1.8} className={className}
        fill={filled ? 'currentColor' : 'none'} aria-hidden focusable={false} />
    );
  };

export const IconHome = wrap(House);
export const IconLibrary = wrap(LibraryBig);
export const IconBook = wrap(BookOpen);
export const IconPlay = wrap(Play);
export const IconPause = wrap(Pause);
export const IconStop = wrap(Square);
export const IconPrev = wrap(SkipBack);
export const IconNext = wrap(SkipForward);
export const IconDoc = wrap(FileText);
export const IconPencil = wrap(PencilLine);
export const IconGear = wrap(Settings);
export const IconSearch = wrap(Search, 20);
export const IconChevron = wrap(ChevronLeft, 18); /* forward in RTL */
export const IconBack = wrap(ChevronRight, 20); /* back in RTL */
export const IconCap = wrap(GraduationCap);
export const IconFlask = wrap(FlaskConical);
export const IconStar = wrap(Star);
export const IconNote = wrap(NotebookPen);
export const IconTrash = wrap(Trash2);
export const IconHeadphones = wrap(Headphones);
export const IconAudio = wrap(AudioLines);
export const IconSparkles = wrap(Sparkles);
export const IconCheck = wrap(CircleCheck);
export const IconListChecks = wrap(ListChecks);
export const IconGlobe = wrap(Globe);
export const IconType = wrap(Type);
export const IconSun = wrap(Sun);
export const IconMoon = wrap(Moon);
export const IconAppearance = wrap(Contrast);
export const IconTrophy = wrap(Trophy);
export const IconCpu = wrap(Cpu, 28);
export const IconBrain = wrap(Brain, 28);
export const IconPhone = wrap(Smartphone, 28);
export const IconLayers = wrap(Layers, 28);
export const IconBraces = wrap(Braces, 28);
export const IconChip = wrap(CircuitBoard, 28);
export const SUBJECT_ICONS: Record<string, (p: P) => React.ReactNode> = {
  cs301: IconCpu, cs302: IconBrain, cs303: IconPhone,
  cs304: IconLayers, cs412: IconBraces, it312: IconChip,
};
