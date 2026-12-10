"use server"

import { joinQuest, JoinQuestResult } from "@/domain/quest/join-quest";
import { getDemoAdventurer } from "@/server/users/queries";
import { revalidatePath } from "next/cache";

export async function acceptQuestAction(questId:string):Promise<JoinQuestResult>{
    if(typeof   questId!=="string" || questId.length === 0){
         return { ok: false, code: "QUEST_NOT_FOUND", message: "Quest not found." };
    }
    const adventurer = await getDemoAdventurer();
  const result = await joinQuest({ adventurerId: adventurer.id, questId });

  if (result.ok) revalidatePath("/");
  return result;
}