import { LoginForm } from "@/features/auth/AuthForms";
import { getActorOrNull } from "@/server/auth/current-actor";
import { DEMO_ACCOUNTS, DEMO_PASSWORD } from "@/server/auth/demo";
import { getDefaultGuild } from "@/server/quests/queries";
import Link from "next/link";
import { redirect } from "next/navigation";

export const instant = false;

export default async function LoginPage() {
  const guild = await getDefaultGuild();

  if (await getActorOrNull(guild.id)) {
    redirect("/");
  }

  const demo =
    process.env.NODE_ENV !== "production"
      ? { accounts: DEMO_ACCOUNTS, password: DEMO_PASSWORD }
      : undefined;

  return (
    <main className="auth-wrap">
      <div className="auth-card">
        <h1>{guild.name}</h1>
        <p>Sign in to the quest board.</p>
        <LoginForm demo={demo} />
        <p className="auth-alt">
          New adventurer? <Link href="/signup">Join the guild</Link>
        </p>
      </div>
    </main>
  );
}
