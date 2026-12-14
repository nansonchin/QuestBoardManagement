import { QuestStatus } from "@prisma/client";
import { QUEST_STATUSES } from "./types";
import { ActivityEntry } from "./detail";
import { STATUS_LABELS } from "../workflow/transitions";

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const isStatus = (value: unknown): value is QuestStatus =>
  typeof value === "string" &&
  (QUEST_STATUSES as readonly string[]).includes(value);

export function describeActivity(entry: ActivityEntry): string {
  const meta = isRecord(entry.metadata) ? entry.metadata : {};
  const who = entry.actorName;

  switch (entry.action) {
    case "QUEST_POSTED":
      return `${who} posted this quest`;
    case "QUEST_ACCEPTED":
      return typeof meta.partysize === "number"
        ? `${who} joined the party (${meta.partySize} now).`
        : `${who} joined the party.`;
    case "STATUS_CHANGED":
      return isStatus(meta.from) && isStatus(meta.to)
        ? `${who} moved the quest from ${STATUS_LABELS[meta.from]} to ${STATUS_LABELS[meta.to]}.`
        : `${who} changed the quest status.`;
    default:
      return `${who} updated the quest.`;
  }
}
