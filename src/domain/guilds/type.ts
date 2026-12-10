import { Adventurer } from "../quest/types";

export const GUILD_ROLES=["MASTER","LEADER","ADVENTURER","GUEST"] as const;
export type GuildRole=(typeof GUILD_ROLES)[number]

export interface Actor extends Adventurer{
    guildRole:GuildRole
}