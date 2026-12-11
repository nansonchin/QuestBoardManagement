import Link from "next/link";
import { BoardView } from "@/features/board/BoardView";
import { KanbanBoard } from "@/features/board/KanbanBoard";
import { UserSwitch } from "@/features/board/UserSwitcher";
import { ReceptionCounter } from "@/features/reception/ReceptionCounter";
import { getDefaultGuild, listGuildQuests } from "@/server/quests/queries";
import { listGuildPeople } from "@/server/users/queries";
import { getCurrentActor } from "@/server/users/session";

export const instant = false;

export default async function Home({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  const { view } = await searchParams;
  const mode = view === "board" ? "board" : "kanban";

  const guild = await getDefaultGuild();
  const actor = await getCurrentActor(guild.id);
  const [quests, people] = await Promise.all([listGuildQuests(guild.id), listGuildPeople(guild.id)]);

  return (
    <>
      <header className="guild-header">
        <h1>
          {guild.name}
          <small>Quest Board</small>
        </h1>
        <nav className="guild-tabs" aria-label="Views">
          <Link href="/?view=kanban" aria-current={mode === "kanban" ? "page" : undefined}>
            Kanban
          </Link>
          <Link href="/?view=board" aria-current={mode === "board" ? "page" : undefined}>
            Bounty Board
          </Link>
        </nav>
        <UserSwitch people={people} currentId={actor.id} />
      </header>
      <main className="board-wrap">
        <div className="board-frame">
          <p className="board-inscription">{mode === "kanban" ? "Quest Progress" : "Guild Notices"}</p>
          {mode === "kanban" ? <KanbanBoard quests={quests} actor={actor} /> : <BoardView quests={quests} adventurer={actor} />}
        </div>
      </main>
      <ReceptionCounter key={actor.id} actor={actor} />
    </>
  );
}
