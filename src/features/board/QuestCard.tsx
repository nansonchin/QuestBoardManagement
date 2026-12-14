import { Quest } from "@/domain/quest/types";
import { CSSProperties, ReactNode } from "react";
import { paperTilt, paperVariant } from "./paper";
import { QuestIcon } from "@/components/ui/QuestIcon";
import Link from "next/link";

interface QuestCardProps{
    quest:Quest;
    locked?:boolean;
    action?:ReactNode;
    href?:string;
}

function PartySlots({filled,max}:{filled:number,max:number}){
    return(
        <span className="party-slots" role="img" aria-label={`${filled} of ${max} party members`}>
            {Array.from({length:max},(_,i)=>(
                <b key={i} data-empty={i>=filled?"":undefined}/>
            ))}
        </span>
    )
}

export function QuestCard({quest,locked=false,action, href}:QuestCardProps){
    const style ={"--tilt":`${paperTilt(quest.id)}deg`} as CSSProperties

    return (
        <article className="paper-card" data-variant={paperVariant(quest.id)} data-locked={locked?"":undefined} style={style}>
            <i className="tack"/>
            <span className="rank-stamp" data-rank={quest.requiredRank} aria-label={`Require rank ${quest.requiredRank}`}>{quest.requiredRank}</span>
            {quest.urgent && <span className="urgent-mark">Emergency</span>}
           <h3 className="paper-title">
        {href ? (
          <Link href={href} scroll={false}>
            {quest.title}
          </Link>
        ) : (
          quest.title
        )}
      </h3>
            <div className="paper-art">
                <QuestIcon name={quest.icon}/>
            </div>
            <div className="paper-lines" aria-hidden="true"/>
            <div className="paper-foot">
                <span>{quest.rewardGold} gold</span>
                <PartySlots filled={quest.memberIds.length} max={quest.maxPartySize}/>
            </div>
            {action}
            {locked && <span className="lock-strap">Rank {quest.requiredRank}+</span>}
        </article>
    )
}