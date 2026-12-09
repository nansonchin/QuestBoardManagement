import { Adventurer, Quest, Rank, RANKS } from "./types";

export type RuleFailureCode ="RANK_TOO_LOW" | "PARTY_FULL" |"ALREADY_JOINED" |"QUEST_NOT_OPEN"

export type RuleResult ={ok:true}| {ok:false, code:RuleFailureCode; message:string};

export type Rule =(adventurer:Adventurer, quest:Quest) => RuleResult

export const rankIndex = (rank:Rank):number =>RANKS.indexOf(rank)

const OK:RuleResult = {ok:true}
const fail = (code:RuleFailureCode,message:string):RuleResult=>({ok:false,code,message})

export const questIsOpen:Rule=(_a,q)=>q.status ==="POSTED" ||q.status ==="ACCEPTED"? OK:fail("QUEST_NOT_OPEN","This quest has already set out.")

export const meetsMinimumRank:Rule=(a,q)=>rankIndex(a.rank)>= rankIndex(q.requiredRank)?OK:fail("RANK_TOO_LOW",`Required rank ${q.requiredRank} or higher`)

export const partyHasRoom:Rule=(_a,q)=>q.memberIds.length<q.maxPartySize? OK : fail("PARTY_FULL","The party is Full")

export const notAlreadyJoined: Rule=(a,q)=>q.memberIds.includes(a.id)?fail("ALREADY_JOINED","You have already accepted this quest"):OK

export const defaultRules: readonly Rule[]=[questIsOpen, meetsMinimumRank, partyHasRoom, notAlreadyJoined];

export function canAcceptQuest(adventurer:Adventurer, quest:Quest,rules:readonly Rule[]=defaultRules):RuleResult{
    for(const rule of rules){
        const result = rule(adventurer,quest);
        if(!result.ok){
            return result
        }
    }
    return OK;
}