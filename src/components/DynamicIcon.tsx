import {
  Award,
  BadgeCheck,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Clock,
  Code2,
  Compass,
  Cpu,
  Globe,
  GraduationCap,
  Laptop,
  Layers,
  Lightbulb,
  Monitor,
  Palette,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  Users,
  type LucideIcon,
} from "lucide-react";

const ICON_MAP: Record<string, LucideIcon> = {
  Award,
  BadgeCheck,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Clock,
  Code2,
  Compass,
  Cpu,
  Globe,
  GraduationCap,
  Laptop,
  Layers,
  Lightbulb,
  Monitor,
  Palette,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  Users,
};

export function DynamicIcon({
  name,
  className,
}: {
  name?: string | null;
  className?: string;
}) {
  const Icon = (name && ICON_MAP[name]) || Sparkles;
  return <Icon className={className} aria-hidden="true" />;
}
