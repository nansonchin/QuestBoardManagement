"use server"

import { joinQuest, JoinQuestResult } from "@/domain/quest/join-quest";
import { QUEST_STATUSES, QuestStatus } from "@/domain/quest/types";
import { getActorOrNull } from "@/server/auth/current-actor";
import { getDefaultGuild } from "@/server/quests/queries";
import { transitionQuest, TransitionResult } from "@/server/quests/transition-quest";
import { getDemoAdventurer } from "@/server/users/queries";
import { getCurrentActor, setDemoUser } from "@/server/users/session";
import { revalidatePath } from "next/cache";

const SIGN_IN_FIRST = { ok: false, code: "UNAUTHENTICATED", message: "Please sign in first." } as const;


export async function acceptQuestAction(questId:string):Promise<JoinQuestResult | typeof SIGN_IN_FIRST>{
    if(typeof   questId!=="string" || questId.length === 0){
         return { ok: false, code: "QUEST_NOT_FOUND", message: "Quest not found." };
    }

    const guild = await getDefaultGuild()
    const actor = await  getActorOrNull(guild.id)
    if(!actor){
      return SIGN_IN_FIRST;
    }
  const result = await joinQuest({ adventurerId: actor.id, questId });

  if (result.ok) revalidatePath("/");
  return result;
}

export async function moveQuestAction(questId:string,to:QuestStatus):Promise<TransitionResult>{
 if (typeof questId !== "string" || !(QUEST_STATUSES as readonly string[]).includes(to)) {
    return { ok: false, code: "INVALID_INPUT", message: "That request does not look right." };
  }

  const guild = await getDefaultGuild();
  const actor = await getActorOrNull(guild.id);
  if(!actor){
    return SIGN_IN_FIRST
  }
  const result = await transitionQuest({ actorId: actor.id, questId, to });
    revalidatePath("/");
  return result;
}

export async function switchDemoUserAction(userId: string): Promise<void> {
  const guild = await getDefaultGuild();
  if (await setDemoUser(guild.id, userId)) revalidatePath("/");
}
