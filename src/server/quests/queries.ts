import { Quest } from "@/domain/quest/types";
import { db } from "../db";
import { questInclude, toDomainQuest } from "./mapper";

export async function getDefaultGuild() {
  return db.guild.findFirstOrThrow({ orderBy: { createdAt: "asc" } });
}


export async function listGuildQuests(guildId:string):Promise<Quest[]>{
    const rows = await db.quest.findMany({
        where:{guildId},
        include:questInclude,
        orderBy:{createdAt:"desc"}
    })
    return rows.map(toDomainQuest)
}