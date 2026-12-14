import {
  canAcceptQuest,
  RuleFailureCode,
  RuleResult,
} from "@/domain/quest/rules";
import { Adventurer, Quest, Rank } from "@/domain/quest/types";
import { QuestCard } from "./QuestCard";
import { AcceptQuestButton } from "./AcceptQuestButton";
import { boardUrl } from "./url";

interface Zone {
  id: string;
  label: string;
  ranks: readonly Rank[];
}

const ZONES: readonly Zone[] = [
  { id: "S", label: "S Rank · Emergency", ranks: ["S"] },
  { id: "A", label: "A Rank", ranks: ["A"] },
  { id: "B", label: "B Rank", ranks: ["B"] },
  { id: "CD", label: "C · D Rank", ranks: ["C", "D"] },
  { id: "EF", label: "Beginners", ranks: ["E", "F"] },
];

const DISABLED_LABELS: Partial<Record<RuleFailureCode, string>> = {
  ALREADY_JOINED: "Joined",
  PARTY_FULL: "Party full",
  QUEST_NOT_OPEN: "Closed",
};

function acceptControl(quest: Quest, result: RuleResult) {
  if (result.ok) return <AcceptQuestButton questId={quest.id} label="Accept" />;
  if (result.code === "RANK_TOO_LOW") return null; // the lock strap already explains this
  return (
    <AcceptQuestButton
      questId={quest.id}
      label={DISABLED_LABELS[result.code] ?? "Unavailable"}
      disabledReason={result.message}
    />
  );
}


export function BoardView({ quests, adventurer }: { quests: Quest[]; adventurer: Adventurer }) {
  return (
    <>
      {ZONES.map((zone) => {
        const zoneQuests = quests.filter((q) => zone.ranks.includes(q.requiredRank));
        return (
          <section key={zone.id} className="zone" aria-label={zone.label}>
            <div className="zone-rail" data-zone={zone.id}>
              <span>{zone.label}</span>
            </div>
            {zoneQuests.length === 0 ? (
              <p className="zone-empty">No quests posted in this section.</p>
            ) : (
              <div className="card-grid">
                {zoneQuests.map((quest) => {
                  const verdict = canAcceptQuest(adventurer, quest);
                  const locked = !verdict.ok && verdict.code === "RANK_TOO_LOW";
                  return <QuestCard key={quest.id} quest={quest} locked={locked} action={acceptControl(quest, verdict)} href={boardUrl("board", quest.id)} />;
                })}
              </div>
            )}
          </section>
        );
      })}
    </>
  );
}
