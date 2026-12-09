import { BoardView } from "@/features/board/BoardView";
import { MOCK_ADVENTURER, MOCK_QUESTS } from "@/features/board/mock-data";

export default function Home() {
  return (
    <>
      <header className="guild-header">
        <h1>
          Adventurers&rsquo; Guild
          <small>Quest Board</small>
        </h1>
        <p className="guild-header__me">{MOCK_ADVENTURER.name} &middot; Rank {MOCK_ADVENTURER.rank}</p>
      </header>
      <main className="board-wrap">
        <div className="board-frame">
          <p className="borad-inscription">Guild  Notices</p>
          <BoardView quests={MOCK_QUESTS} adventurer={MOCK_ADVENTURER}/>
        </div>
      </main>
    </>
  );
}
