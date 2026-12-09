import { canAcceptQuest } from "@/domain/quest/rules";
import { Adventurer, Quest, Rank } from "@/domain/quest/types";
import { QuestCard } from "./QuestCard";

interface Zone{
    id:string;
    label:string;
    ranks:readonly Rank[]
}

const ZONES: readonly Zone[] = [
  { id: "S", label: "S Rank · Emergency", ranks: ["S"] },
  { id: "A", label: "A Rank", ranks: ["A"] },
  { id: "B", label: "B Rank", ranks: ["B"] },
  { id: "CD", label: "C · D Rank", ranks: ["C", "D"] },
  { id: "EF", label: "Beginners", ranks: ["E", "F"] },
];

export function BoardView({quests,adventurer}:{quests:Quest[];adventurer:Adventurer}){
    return(
        <>
        {
            ZONES.map((zone)=>{
                const zoneQuests = quests.filter((q)=> zone.ranks.includes(q.requiredRank))
                return(
                    <section key={zone.id} className="zone" aria-label={zone.label}>
                        <div className="zone-rail">
                            <span>{zone.label}</span>
                        </div>
                        {zoneQuests.length === 0?(
                            <p className="zone-empty">No quests posted in this section</p>
                        ):(
                            <div className="card-grid">
                                {
                                    zoneQuests.map((quest)=>{
                                        const result = canAcceptQuest(adventurer,quest);
                                        const locked = !result.ok && result.code === "RANK_TOO_LOW";
                                        return(
                                            <QuestCard key={quest.id} quest={quest} locked={locked}/>
                                        )
                                    })
                                }
                            </div>
                        )}
                        
                    </section>
                )
            })
        }
        </>
    )
}