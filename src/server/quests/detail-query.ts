import "server-only";
import type { QuestDetail } from "@/domain/quest/detail";
import { db } from "@/server/db";
import { toDomainQuest } from "./mapper";

/** Loads one quest for the drawer. Scoped to the guild, so another guild's quest is "not found". */
export async function getQuestDetail(questId: string, guildId: string): Promise<QuestDetail | null> {
  const row = await db.quest.findFirst({
    where: { id: questId, guildId },
    include: {
      members: {
        include: { user: { select: { id: true, name: true, rank: true } } },
        orderBy: { joinedAt: "asc" },
      },
      activities: {
        include: { actor: { select: { name: true } } },
        orderBy: { createdAt: "desc" },
        take: 30,
      },
    },
  });
  if (!row) return null;

  return {
    quest: toDomainQuest({ ...row, members: row.members.map((m) => ({ userId: m.userId })) }),
    members: row.members.map((m) => ({ id: m.user.id, name: m.user.name, rank: m.user.rank, isLeader: m.isLeader })),
    activity: row.activities.map((a) => ({
      id: a.id,
      action: a.action,
      actorName: a.actor.name,
      createdAt: a.createdAt.toISOString(),
      metadata: a.metadata,
    })),
  };
}
