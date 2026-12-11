import type { Quest } from "@/domain/quest/types";
import { QuestIcon } from "./QuestIcon";

export function QuestArt({quest}:{quest:Pick<Quest,"icon"|"imageUrl"|"title">}){
    if(quest.imageUrl){
        return <img src={quest.imageUrl} alt={`Illustration for ${quest.title}`} loading="lazy" />;
  }
  return <QuestIcon name={quest.icon} />;
}