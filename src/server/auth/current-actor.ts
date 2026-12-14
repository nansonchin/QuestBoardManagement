import { Actor } from "@/domain/guilds/type";
import { db } from "../db";
import { redirect } from "next/navigation";
import { getSessionUser } from "./session";

export async function getActorOrNull(guildId: string): Promise<Actor | null> {
  const user = await getSessionUser();

  if (!user) {
    return null;
  }

   const membership = await db.guildMember.findUnique({
    where: { guildId_userId: { guildId, userId: user.id } },
  });

  if(!membership){
    return null
  }

  return {
    id: user.id,
    name: user.name,
    rank: user.rank,
    guildRole: membership.role,
  };
}

export async function requireActor(guildId: string): Promise<Actor> {
  const actor = await getActorOrNull(guildId);
  if (!actor) redirect("login");
  return actor;
}
