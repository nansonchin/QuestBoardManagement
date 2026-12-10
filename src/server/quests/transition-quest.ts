import { joinQuest } from "@/domain/quest/join-quest";
import { QuestStatus } from "@prisma/client";
import { moveQuest } from "./move-quest";
import { db } from "../db";

export type TransitionResult =
  | { ok: true; status: QuestStatus }
  | { ok: false; code: string; message: string };

export async function transitionQuest(input: {
  actorId: string;
  questId: string;
  to: QuestStatus;
}): Promise<TransitionResult> {
  const current = await db.quest.findUnique({
    where: { id: input.questId },
    select: { status: true },
  });

  if (!current)
    return { ok: false, code: "QUEST_NOT_FOUND", message: "Quest not found." };

  if (current.status === "POSTED" && input.to === "ACCEPTED") {
    const joined = await joinQuest({
      adventurerId: input.actorId,
      questId: input.questId,
    });
    return joined.ok ? { ok: true, status: "ACCEPTED" } : joined;
  }

  return moveQuest(input);
}
