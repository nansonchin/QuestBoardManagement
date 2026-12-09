import { QuestStatus } from "../quest/types";

export const TRANSITIONS:Record<QuestStatus,readonly QuestStatus[]>={
    POSTED:["ACCEPTED"],
    ACCEPTED:["RUNNING","POSTED"],
    RUNNING:["REVIEW"],
    REVIEW:["CLEARED","RUNNING"],
    CLEARED:[]
}

export const STATUS_LABELS:Record<QuestStatus,string>={
    POSTED:"Posted",
    ACCEPTED:"Accepted",
    RUNNING:"In Progress",
    REVIEW:"In Review",
    CLEARED:"Cleared"
}

export const canTransition = (from:QuestStatus,to:QuestStatus):boolean=> TRANSITIONS[from].includes(to)