import { BoardView } from "@/features/board/BoardView";
import { MOCK_ADVENTURER, MOCK_QUESTS } from "@/features/board/mock-data";
import { getDefaultGuild, listGuildQuests } from "@/server/quests/queries";
import { getDemoAdventurer } from "@/server/users/queries";

export default async function Home() {
  const guild = await getDefaultGuild()
  const [quests,adventurer] = await Promise.all([listGuildQuests(guild.id),getDemoAdventurer()])
  return (
    <>
      <header className="guild-header">
        <h1>
          {guild.name}
          <small>Quest Board</small>
        </h1>
        <p className="guild-header__me">{adventurer.name} &middot; Rank {adventurer.rank}</p>
      </header>
      <main className="board-wrap">
        <div className="board-frame">
          <p className="borad-inscription">Guild  Notices</p>
          <BoardView quests={quests} adventurer={adventurer}/>
        </div>
      </main>
    </>
  );
}
