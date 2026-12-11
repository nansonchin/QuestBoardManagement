import { Actor } from "@/domain/guilds/type";
import { db } from "../db";
import { toDomainAdventurer } from "./mapper";

export type CreateQuestFailureCode =
  | "FORBIDDEN"
  | "ACTOR_NOT_FOUND"
  | "IMAGE_TOO_LARGE"
  | "IMAGE_UNSUPPORTED";

export type CreateQuestResult =
  | { ok: true; questId: string }
  | { ok: false; code: CreateQuestFailureCode; message: string };

const fail = (
  code: CreateQuestFailureCode,
  message: string,
): CreateQuestResult => ({ ok: false, code, message });

interface CreateQuestArgs {
  actorId: string;
  guildId: string;
  input: CreateQuestInput;
  image?: Uint8Array;
}

export async function createQuest({
  actorId,
  guildId,
  input,
  image,
}: CreateQuestArgs): Promise<CreateQuestResult> {
  const membership = await db.guildMember.findUnique({
    where: {
      guildId_userId: {
        guildId,
        userId: actorId,
      },
    },
    include: {
      user: true,
    },
  });
  if (!membership) {
    return fail("ACTOR_NOT_FOUND", "You are not a member of this guild.");
  }

  const actor: Actor = {
    ...toDomainAdventurer(membership.user),
    guildRole: membership.role,
  };

  const permission = canPostQuest(actor);

  if (!permission.ok) {
    return fail("FORBIDDEN", permission.message);
  }

  let imageUrl: string | null = null;
  if (image && image.byteLength > 0) {
    if (image.byteLength > MAX_IMAGE_BYTES)
      return fail("IMAGE_TOO_LARGE", "That image is larger than 3 MB.");
    const kind = sniffImage(image);
    if (!kind)
      return fail(
        "IMAGE_UNSUPPORTED",
        "Please upload a PNG, JPEG or WebP image.",
      );
    imageUrl = await imageStorage.save(image, kind.ext);
  }

  try{
    const quest= await db.$transaction(async(tx)=>{
        const created = await tx.quest.create({
            data:{
                guildId;
                title:input.title;
                   description: input.description,
          requiredRank: input.requiredRank,
          difficulty: input.difficulty,
          minPartySize: input.minPartySize,
          maxPartySize: input.maxPartySize,
          rewardGold: input.rewardGold,
          rewardExp: input.rewardExp,
          deadline: input.deadline ? new Date(input.deadline) : null,
          urgent: input.urgent,
          icon: input.icon,
          imageUrl,
            }
        })
    })
  }catch(error){
    if(imageUrl){
        await imageStorage.remove(imageUrl)
        throw error
    }
  }
}
