import { Adventurer, Quest } from "@/domain/quest/types";
import { Prisma } from "@prisma/client";

export const questInclude = { members: { select: { userId: true } } } satisfies Prisma.QuestInclude;
export type QuestRow = Prisma.QuestGetPayload<{ include: typeof questInclude }>;


export function toDomainQuest(row: QuestRow): Quest {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    requiredRank: row.requiredRank,
    difficulty: row.difficulty as Quest["difficulty"],
    minPartySize: row.minPartySize,
    maxPartySize: row.maxPartySize,
    rewardGold: row.rewardGold,
    rewardExp: row.rewardExp,
    deadline: row.deadline ? row.deadline.toISOString().slice(0, 10) : null,
    status: row.status,
    urgent: row.urgent,
    icon: row.icon,
    imageUrl: row.imageUrl,
    memberIds: row.members.map((m) => m.userId),
  };
}

export function toDomainAdventurer(user: { id: string; name: string; rank: Adventurer["rank"] }): Adventurer {
  return { id: user.id, name: user.name, rank: user.rank };
}
