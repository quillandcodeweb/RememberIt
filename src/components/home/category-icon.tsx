import {
  BookOpen,
  Flag,
  Map,
  Mountain,
  Music,
  Pencil,
  Plane,
  Shapes,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import type { Category } from "@/lib/events/types";

const ICONS: Record<string, LucideIcon> = {
  book: BookOpen,
  flag: Flag,
  map: Map,
  mountain: Mountain,
  music: Music,
  pencil: Pencil,
  plane: Plane,
  sparkles: Sparkles,
};

export function CategoryIcon({ category }: { category: Category }) {
  const Icon = ICONS[category.icon] ?? Shapes;
  return (
    <span
      className="grid size-10 shrink-0 place-items-center rounded-full text-[#27221d]"
      style={{ backgroundColor: `var(--cat-${category.color})` }}
    >
      <Icon aria-hidden className="size-5" />
    </span>
  );
}
