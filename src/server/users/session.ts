import { Actor } from "@/domain/guilds/type";
import { cookies } from "next/headers";
import { db } from "../db";

const COOKIE = "qb-demo-user";
const DEFAULT_EMAIL = "chin@guild.dev";

export async function getCurrentActor(guildId:string):Promise<Actor>{
    const jar = await cookies()
    const savedId = jar.get(COOKIE)?.value

    const saved = savedId? await db.guildMember.findUnique({
        where:{
            guildId_userId:{
                guildId,userId:savedId
            }
        },
        include:{user:true}
    }):null

    const membership =
    saved ?? (await db.guildMember.findFirstOrThrow({ where: { guildId, user: { email: DEFAULT_EMAIL } }, include: { user: true } }));
      return {
    id: membership.user.id,
    name: membership.user.name,
    rank: membership.user.rank,
    guildRole: membership.role,
  };
}

export  async function setDemoUser(guildId:string,userId:string):Promise<boolean>{
    const membership= await db.guildMember.findUnique({
        where:{
            guildId_userId:{guildId,userId}
        }
    })
    if(!membership){
        return false
    }
    (await cookies()).set(COOKIE, userId, { path: "/", httpOnly: true, sameSite: "lax" });
  return true;
}