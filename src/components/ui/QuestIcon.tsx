  // src/components/ui/QuestIcon.tsx
import type { ReactNode } from "react";
import type { QuestIconName } from "@/domain/quest/types";

const PATHS: Record<QuestIconName, ReactNode> = {
  sword: (<><path d="M50 8l6 6-28 28-6-6z" /><path d="M17 41l8 8M22 46L11 57" /><circle cx="9" cy="59" r="2.5" /></>),
  helm: (<><path d="M16 48V28Q16 12 32 12T48 28v20z" /><path d="M16 34h32M32 34v14M32 12Q40 4 48 8" /></>),
  bow: (<><path d="M18 8Q52 32 18 56z" /><path d="M10 32h38M48 32l-6-4M48 32l-6 4" /></>),
  leaf: (<><path d="M14 50Q10 18 50 12Q54 48 18 52z" /><path d="M14 50Q30 34 46 18M26 40l-2-10M34 32l4-8" /></>),
  column: (<path d="M12 54h40M16 48h32M20 48V20M32 48V20M44 48V20M14 20h36M18 14h28" />),
  flame: (<><path d="M32 6Q44 22 40 34Q50 30 48 44Q46 58 32 58Q16 58 16 44Q16 32 26 28Q22 18 32 6z" /><path d="M32 58Q24 52 28 42Q32 48 38 44" /></>),
  skull: (<><path d="M18 34Q14 10 32 10T46 34l-4 4v12H22V38z" /><circle cx="25" cy="30" r="4" /><circle cx="39" cy="30" r="4" /><path d="M32 38l-3 6h6zM28 50v-6M36 50v-6" /></>),
};

export function QuestIcon({ name }: { name: QuestIconName }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {PATHS[name]}
    </svg>
  );
}
