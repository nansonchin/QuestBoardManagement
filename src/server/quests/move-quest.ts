import { canMoveQuest, MoveFailureCode } from "@/domain/workflow/guard";
import { Quest, QuestStatus } from "@prisma/client";
import { db } from "../db";
import { questInclude, toDomainAdventurer, toDomainQuest } from "./mapper";
import { Actor } from "@/domain/guilds/type";

export type MoveQuestFailureCode =
  | MoveFailureCode
  | "QUEST_NOT_FOUND"
  | "ACTOR_NOT_FOUND";

export type MoveQuestResult =
  | { ok: true; status: QuestStatus }
  | { ok: false; code: MoveQuestFailureCode; message: string };

const fail = (
  code: MoveQuestFailureCode,
  message: string,
): MoveQuestResult => ({ ok: false, code, message });

export async function moveQuest(input: {
  actorId: string;
  questId: string;
  to: QuestStatus;
}): Promise<MoveQuestResult> {
  const { actorId, questId, to } = input;

  return db.$transaction(
    async (tx): Promise<MoveQuestResult> => {
      const locked = await tx.$queryRaw<
        { id: string }[]
      >`SELECT id FROM "Quest" WHERE id = ${questId} FOR UPDATE`;
      if (locked.length === 0) {
        return fail("QUEST_NOT_FOUND", "Quest not found.");
      }

      const questRow = await tx.quest.findUnique({
        where: { id: questId },
        include: questInclude,
      });
      if (!questRow) return fail("QUEST_NOT_FOUND", "Quest not found.");
      const userRow = await tx.user.findUnique({ where: { id: actorId } });

      const membership = await tx.guildMember.findUnique({
        where: {
          guildId_userId: { guildId: questRow.guildId, userId: actorId },
        },
      });
      if (!userRow || !membership)
        return fail("ACTOR_NOT_FOUND", "You are not a member of this guild.");

      const quest = toDomainQuest(questRow);
      const actor: Actor = {
        ...toDomainAdventurer(userRow),
        guildRole: membership.role,
      };
      const verdict = canMoveQuest(actor, quest, to);
      if (!verdict.ok) return verdict;

      await tx.quest.update({ where: { id: questId }, data: { status: to } });

      if (to === "CLEARED") {
        await tx.user.updateMany({
          where: { id: { in: quest.memberIds } },
          data: {
            gold: { increment: quest.rewardGold },
            exp: { increment: quest.rewardExp },
          },
        });
      }

      await tx.questActivity.create({
        data: {
          questId,
          actorId,
          action: "STATUS_CHANGED",
          metadata: { from: quest.status, to },
        },
      });

      return { ok: true, status: to };
    },
    { maxWait: 10_000, timeout: 10_000 },
  );
}
