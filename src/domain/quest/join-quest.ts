import { db } from "@/server/db";
import { canAcceptQuest, RuleFailureCode } from "./rules";
import { questInclude, toDomainAdventurer, toDomainQuest } from "@/server/quests/mapper";
import { canTransition } from "../workflow/transitions";
import { Prisma } from "@prisma/client";

export type JoinQuestFailureCode =
  | RuleFailureCode
  | "QUEST_NOT_FOUND"
  | "ADVENTURER_NOT_FOUND";

export type JoinQuestResult =
  | { ok: true; partySize: number }
  | { ok: false; code: JoinQuestFailureCode; message: string };

const fail = (
  code: JoinQuestFailureCode,
  message: string,
): JoinQuestResult => ({
  ok: false,
  code,
  message,
});

export async function joinQuest(input: {
  adventurerId: string;
  questId: string;
}): Promise<JoinQuestResult> {
  const { adventurerId, questId } = input;
  try{
    return await db.$transaction(
        async(tx):Promise<JoinQuestResult>=>{
               const locked = await tx.$queryRaw<{ id: string }[]>`SELECT id FROM "Quest" WHERE id = ${questId} FOR UPDATE`;

            if(locked.length === 0){
                return fail("QUEST_NOT_FOUND","Quest not found.")
            }

            const questRow = await tx.quest.findUnique({
                where:{id:questId},
                include:questInclude
            })
            const userRow = await tx.user.findUnique({
                where:{id:adventurerId}
            })

            if(!questRow){
                return fail("QUEST_NOT_FOUND","Quest not found");
            }
            if(!userRow){
                return  fail("ADVENTURER_NOT_FOUND","Adventurer not found")
            }

            const quest = toDomainQuest(questRow)
            const adventurer =  toDomainAdventurer(userRow)

            const verdict = canAcceptQuest(adventurer,quest);
            if(!verdict.ok){
                return verdict
            }

            await tx.questMember.create({
                data:{
                    questId,userId:adventurerId,isLeader:quest.memberIds.length ===0
                }
            })

            if(quest.status ==="POSTED" && canTransition("POSTED","ACCEPTED")){
                await tx.quest.update({where:{id:questId},data:{status:"ACCEPTED"}})
            }

            const partySize = quest.memberIds.length +1;
            await tx.questActivity.create({
                data:{questId,actorId:adventurerId,action:"QUEST_ACCEPTED",metada:{partySize}}
            })

            return {
                ok:true,
                partySize
            }
        },
        {maxWait:10_000,timeout:10_000}
    )
  }catch(error){
    if(error instanceof Prisma.PrismaClientKnownRequestError && error.code ==="P2002"){
        return fail("ALREADY_JOINED","You have already accepted this quest")
    }
    throw error
  }
}
