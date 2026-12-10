import { Adventurer } from "@/domain/quest/types";
import { db } from "../db";
import { toDomainAdventurer } from "../quests/mapper";
import { Actor } from "@/domain/guilds/type";

const DEMO_EMAIL="chin@guild.dev"

export async function getDemoAdventurer():Promise<Adventurer>{
    const user = await db.user.findUniqueOrThrow({where:{email:DEMO_EMAIL}})
    return toDomainAdventurer(user)
}

export async function listGuildPeople(guildId: string): Promise<Actor[]> {
  const rows = await db.guildMember.findMany({
    where: { guildId },
    include: { user: true },
    orderBy: { joinedAt: "asc" },
  });
  return rows.map((m) => ({ id: m.user.id, name: m.user.name, rank: m.user.rank, guildRole: m.role }));
}
