import { Adventurer, Quest } from "../types";
import { canAcceptQuest } from "../rules";
import {describe, expect, it} from "vitest"

const hero:Adventurer={
    id:"u1",
    name:"plaer",
    rank:"B"
}

const makeQuest=(overrides:Partial<Quest>={}):Quest=>({
    id:"q1",
    title:"Test quest",
    description:"",
    requiredRank:"C",
    difficulty:2,
    minPartySize:1,
    maxPartySize:3,
    rewardGold:100,
    rewardExp:50,
    deadline:null,
    status:"POSTED",
    urgent:false,
    icon:"sword",
    memberIds:[],
    ...overrides,
})

describe("can Accept Quest",()=>{
    it("accepts when rank is high enough and the party has room",()=>{
      expect(canAcceptQuest(hero,makeQuest()))  
    })

    it("accepts a quest that requires exactly the adventurer's rank",()=>{
        expect(canAcceptQuest(hero,makeQuest({requiredRank:"B"})).ok).toBe(true)
    })

    it("rejects when the ranks is too low",()=>{
        const result = canAcceptQuest(hero,makeQuest({requiredRank:"A"}))
        expect(result).toMatchObject({ok:false,code:"RANK_TOO_LOW"})
    })

    it("rejects when the party is full",()=>{
         const result = canAcceptQuest(hero,makeQuest({maxPartySize:2,memberIds:["a","b"]}))
        expect(result).toMatchObject({ok:false,code:"PARTY_FULL"})
    })
    it("rejects when the adventurer already joined",()=>{
          const result = canAcceptQuest(hero,makeQuest({memberIds:["u1"]}))
        expect(result).toMatchObject({ok:false,code:"ALREADY_JOINED"})
    })
    it("rejects quests that have already set out",()=>{
        const result = canAcceptQuest(hero,makeQuest({status:"RUNNING"}));
        expect(result).toMatchObject({ok:false,code:"QUEST_NOT_OPEN"})
    })
})