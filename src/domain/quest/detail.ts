import { Quest, Rank } from "./types";

export interface PartyMember{
    id:string;
    name:string;
    rank:Rank
    isLeader:boolean;
}

export interface ActivityEntry{
    id:string;
    action:string;
    actorName:string;
    createdAt:string;
    metadata:unknown
}

export interface QuestDetail{
    quest:Quest;
    members:PartyMember[]
    activity:ActivityEntry[]
}