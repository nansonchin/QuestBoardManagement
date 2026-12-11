import { Actor } from "./type";

export type PermissionResult = { ok: true } | { ok: false; code: "FORBIDDEN"; message: string };

export function canPostQuest(actor: Actor): PermissionResult {
  if (actor.guildRole === "MASTER" || actor.guildRole === "LEADER") return { ok: true };
  return { ok: false, code: "FORBIDDEN", message: "Only the guild master and party leaders can post quests." };
}
