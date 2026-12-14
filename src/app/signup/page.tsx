import { SignUpForm } from "@/features/auth/AuthForms";
import { getActorOrNull } from "@/server/auth/current-actor";
import { getDefaultGuild } from "@/server/quests/queries";
import Link from "next/link";
import { redirect } from "next/navigation";

export const instant = false;

export default async function SignUpPage(){
    const guild = await getDefaultGuild()
    if(await getActorOrNull(guild.id)){
        redirect("/")
    }

     return (
    <main className="auth-wrap">
      <div className="auth-card">
        <h1>Join {guild.name}</h1>
        <p>New adventurers start at Rank F.</p>
        <SignUpForm />
        <p className="auth-alt">
          Already registered? <Link href="/login">Sign in</Link>
        </p>
      </div>
    </main>
  );
}