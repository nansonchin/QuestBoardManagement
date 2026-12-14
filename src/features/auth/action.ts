"use server";

import { signInSchema, signUpSchema } from "@/domain/auth/schema";
import { authenticate, registerUser } from "@/server/auth/account";
import { endSession, startSession } from "@/server/auth/session";
import { getDefaultGuild } from "@/server/quests/queries";
import { redirect } from "next/navigation";

export interface AuthFormState {
  error?: string;
  fieldErrors?: Record<string, string[] | undefined>;
  email?: string;
}

const emailOf = (formData: FormData) => String(formData.get("email") ?? "");

export async function signInAction(
  _previous: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const parsed = signInSchema.safeParse(Object.fromEntries(formData));

  if (!parsed.success) {
    return {
      fieldErrors: parsed.error.flatten().fieldErrors,
      email: emailOf(formData),
    };
  }
  const result = await authenticate(parsed.data);
  if (!result.ok) {
    return { error: result.message, email: parsed.data.email };
  }

  await startSession(result.userId);
  redirect("/");
}

export async function signUpAction(
  _previous: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const parsed = signUpSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success)
    return {
      fieldErrors: parsed.error.flatten().fieldErrors,
      email: emailOf(formData),
    };

  const guild = await getDefaultGuild();
  const result = await registerUser({
    name: parsed.data.name,
    email: parsed.data.email,
    password: parsed.data.password,
    guildId: guild.id,
  });

  if (!result.ok) return { error: result.message, email: parsed.data.email };

  await startSession(result.userId);
  redirect("/");
}


export async function signOutAction(): Promise<void> {
  await endSession();
  redirect("/login");
}
