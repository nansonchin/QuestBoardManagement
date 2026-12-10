import { canAcceptQuest, type RuleFailureCode } from "@/domain/quest/rules";
import type { Quest, QuestStatus } from "@/domain/quest/types";
import { canTransition, STATUS_LABELS } from "./transitions";
import { Actor } from "../guilds/type";

export type MoveFailureCode =
  | RuleFailureCode
  | "INVALID_TRANSITION"
  | "NOT_IN_PARTY"
  | "PARTY_TOO_SMALL"
  | "GUILD_MASTER_ONLY";

export type MoveResult = { ok: true } | { ok: false; code: MoveFailureCode; message: string };

const OK: MoveResult = { ok: true };
const fail = (code: MoveFailureCode, message: string): MoveResult => ({ ok: false, code, message });

/**
 * Can this actor move this quest to the given status?
 * Pure function: the browser uses it for instant feedback, the server uses it as the final authority.
 */
export function canMoveQuest(actor: Actor, quest: Quest, to: QuestStatus): MoveResult {
  const from = quest.status;

  if (from === to) {
    return fail("INVALID_TRANSITION", `The quest is already “${STATUS_LABELS[to]}”.`);
  }
  if (!canTransition(from, to)) {
    return fail("INVALID_TRANSITION", `A quest cannot go from “${STATUS_LABELS[from]}” to “${STATUS_LABELS[to]}”.`);
  }

  // Moving a posted quest to Accepted means joining its party: the acceptance rules decide.
  if (from === "POSTED") return canAcceptQuest(actor, quest);

  const isMaster = actor.guildRole === "MASTER";

  if (!isMaster && !quest.memberIds.includes(actor.id)) {
    return fail("NOT_IN_PARTY", "Only party members or the guild master can move this quest.");
  }
  if (from === "REVIEW" && !isMaster) {
    return fail("GUILD_MASTER_ONLY", "Only the guild master can review a quest.");
  }
  if (from === "ACCEPTED" && to === "RUNNING") {
    const missing = quest.minPartySize - quest.memberIds.length;
    if (missing > 0) {
      return fail("PARTY_TOO_SMALL", `The party needs ${missing} more adventurer${missing === 1 ? "" : "s"} before setting out.`);
    }
  }
  return OK;
}

export function previewMove(quest: Quest, to: QuestStatus, actorId: string): Quest {
  const joins = quest.status === "POSTED" && to === "ACCEPTED" && !quest.memberIds.includes(actorId);
  return { ...quest, status: to, memberIds: joins ? [...quest.memberIds, actorId] : quest.memberIds };
}
