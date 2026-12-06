import { type THomeIconName } from "@/features/home/constants/home.data";
import {
  BarChart3,
  CalendarDays,
  FileCheck,
  Layers,
  Lightbulb,
  Target,
  Ticket,
  Timer,
  Trophy,
  type LucideIcon,
} from "lucide-react";

const ICONS: Record<THomeIconName, LucideIcon> = {
  Ticket,
  Timer,
  Trophy,
  FileCheck,
  CalendarDays,
  BarChart3,
  Target,
  Layers,
  Lightbulb,
};

const TONES = {
  light:
    "from-primary-100 to-primary-50 text-primary-600 ring-primary-200/70 bg-gradient-to-br shadow-sm ring-1",
  dark: "bg-white/15 text-white ring-white/25 shadow-sm ring-1",
} as const;

type THomeIconProps = {
  name: THomeIconName;
  tone?: keyof typeof TONES;
  className?: string;
};

/**
 * Icon trang trí trong ô bo tròn có gradient; chữ bên cạnh đã mang nghĩa nên ẩn khỏi trình đọc màn
 * hình.
 */
export function HomeIcon({ name, tone = "light", className = "" }: THomeIconProps) {
  const Icon = ICONS[name];

  return (
    <span
      aria-hidden="true"
      className={`inline-flex size-14 shrink-0 items-center justify-center rounded-2xl ${TONES[tone]} ${className}`}
    >
      <Icon className="size-7" />
    </span>
  );
}
