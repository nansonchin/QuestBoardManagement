import { Adventurer } from "@/domain/quest/types";
import { db } from "../db";
import { toDomainAdventurer } from "../quests/mapper";

const DEMO_EMAIL="chin@guild.dev"

export async function getDemoAdventurer():Promise<Adventurer>{
    const user = await db.user.findUniqueOrThrow({where:{email:DEMO_EMAIL}})
    return toDomainAdventurer(user)
}