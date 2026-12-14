import Link from "next/link";
import { BoardView } from "@/features/board/BoardView";
import { KanbanBoard } from "@/features/board/KanbanBoard";
import { UserSwitch } from "@/features/board/UserSwitcher";
import { ReceptionCounter } from "@/features/reception/ReceptionCounter";
import { getDefaultGuild, listGuildQuests } from "@/server/quests/queries";
import { listGuildPeople } from "@/server/users/queries";
import { getCurrentActor } from "@/server/users/session";
import { getQuestDetail } from "@/server/quests/detail-query";
import { boardUrl } from "@/features/board/url";
import { QuestDrawer } from "@/features/quest-detail/QuestDrawer";
import { requireActor } from "@/server/auth/current-actor";
import { signOutAction } from "@/features/auth/action";

export const instant = false;

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ view?: string; quest?: string }>;
}) {
  const { view, quest: questId } = await searchParams;
  const mode = view === "board" ? "board" : "kanban";

  const guild = await getDefaultGuild();
  const actor = await requireActor(guild.id);
  const roleLabel =
    actor.guildRole === "MASTER"
      ? "Guild Master"
      : actor.guildRole === "LEADER"
        ? "Party Leader"
        : `Rank ${actor.rank}`;

  const quests = await listGuildQuests(guild.id);
  const detail = questId ? await getQuestDetail(questId, guild.id) : null;

  return (
    <>
      <header className="guild-header">
        <h1>
          {guild.name}
          <small>Quest Board</small>
        </h1>
        <nav className="guild-tabs" aria-label="Views">
          <Link
            href="/?view=kanban"
            aria-current={mode === "kanban" ? "page" : undefined}
          >
            Kanban
          </Link>
          <Link
            href="/?view=board"
            aria-current={mode === "board" ? "page" : undefined}
          >
            Bounty Board
          </Link>
        </nav>
        <div className="user-box">
          <span>
            {actor.name} · {roleLabel}
          </span>
          <form action={signOutAction}>
            <button type="submit">Sign out</button>
          </form>
        </div>
      </header>
      <main className="board-wrap">
        <div className="board-frame">
          <p className="board-inscription">
            {mode === "kanban" ? "Quest Progress" : "Guild Notices"}
          </p>
          {mode === "kanban" ? (
            <KanbanBoard quests={quests} actor={actor} />
          ) : (
            <BoardView quests={quests} adventurer={actor} />
          )}
        </div>
      </main>
      {detail && (
        <QuestDrawer
          key={detail.quest.id}
          detail={detail}
          actor={actor}
          closeHref={boardUrl(mode)}
        />
      )}
      <ReceptionCounter key={actor.id} actor={actor} />
    </>
  );
}
