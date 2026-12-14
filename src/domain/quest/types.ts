// src/domain/quest/types.ts
export const RANKS = ["F", "E", "D", "C", "B", "A", "S"] as const;
export type Rank = (typeof RANKS)[number];

export const QUEST_STATUSES = ["POSTED", "ACCEPTED", "RUNNING", "REVIEW", "CLEARED"] as const;
export type QuestStatus = (typeof QUEST_STATUSES)[number];

export const QUEST_ICONS = ["sword", "helm", "bow", "leaf", "column", "flame", "skull"] as const;
export type QuestIconName = (typeof QUEST_ICONS)[number];

export interface Quest {
  id: string;
  title: string;
  description: string;
  requiredRank: Rank;
  difficulty: 1 | 2 | 3 | 4 | 5;
  minPartySize: number;
  maxPartySize: number;
  rewardGold: number;
  rewardExp: number;
  deadline: string | null; // ISO date (YYYY-MM-DD)
  status: QuestStatus;
  urgent: boolean;
  icon: QuestIconName;
  memberIds: string[];
  imageUrl?: string | null;
}

export interface Adventurer {
  id: string;
  name: string;
  rank: Rank;
}
