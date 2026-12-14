import { canPostQuest } from "@/domain/guilds/permissions";
import { createQuestSchema } from "@/domain/quest/create-quest-schema";
import { getActorOrNull } from "@/server/auth/current-actor";
import { createQuest, CreateQuestFailureCode } from "@/server/quests/create-quest";
import { getDefaultGuild } from "@/server/quests/queries";
import { getCurrentActor } from "@/server/users/session";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

const STATUS_BY_CODE: Record<CreateQuestFailureCode, number> = {
  FORBIDDEN: 403,
  ACTOR_NOT_FOUND: 403,
  IMAGE_TOO_LARGE: 413,
  IMAGE_UNSUPPORTED: 415,
};

function errorResponse(
  status: number,
  code: string,
  message: string,
  fieldErrors?: Record<string, string[] | undefined>,
) {
  return NextResponse.json(
    { error: { code, message, fieldErrors } },
    { status },
  );
}

export async function POST(request: Request) {
  const guild = await getDefaultGuild();
  const actor = await getActorOrNull(guild.id);
  if(!actor)return errorResponse(401, "UNAUTHENTICATED", "Please sign in to post a quest.");

  const permission = canPostQuest(actor);
  if (!permission.ok)
    return errorResponse(403, permission.code, permission.message);

  let form:FormData;
  try{
    form = await request.formData()
  }catch{
    return errorResponse(400,"INVALID_BODY","Send the quest as multipart form data")
  }

  const {image,...fields} = Object.fromEntries(form)
  const parsed = createQuestSchema.safeParse(fields);
  if (!parsed.success) {
    return errorResponse(400, "VALIDATION_FAILED", "Some quest details are not valid.", parsed.error.flatten().fieldErrors);
  }
    const imageBytes = image instanceof File && image.size > 0 ? new Uint8Array(await image.arrayBuffer()) : undefined;

  const result = await createQuest({ actorId: actor.id, guildId: guild.id, input: parsed.data, image: imageBytes });
  if (!result.ok) return errorResponse(STATUS_BY_CODE[result.code], result.code, result.message);

  revalidatePath("/");
  return NextResponse.json({ questId: result.questId }, { status: 201 });
}
