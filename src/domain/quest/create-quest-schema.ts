// src/domain/quest/create-quest-schema.ts
import { z } from "zod";
import { QUEST_ICONS, RANKS } from "./types";

const emptyToUndefined = (value: unknown) => (typeof value === "string" && value.trim() === "" ? undefined : value);

export const createQuestSchema = z
  .object({
    title: z.string().trim().min(3, "Give the quest a title (at least 3 characters).").max(60, "Keep the title under 60 characters."),
    description: z.string().trim().min(10, "Describe the quest (at least 10 characters).").max(2000, "Keep the description under 2000 characters."),
    requiredRank: z.enum(RANKS),
    difficulty: z.coerce.number().int().min(1, "Difficulty is 1 to 5 stars.").max(5, "Difficulty is 1 to 5 stars."),
    minPartySize: z.coerce.number().int().min(1, "At least 1 adventurer.").max(10, "At most 10 adventurers."),
    maxPartySize: z.coerce.number().int().min(1, "At least 1 adventurer.").max(10, "At most 10 adventurers."),
    rewardGold: z.coerce.number().int().min(0, "Gold cannot be negative.").max(1_000_000, "That is too much gold."),
    rewardExp: z.coerce.number().int().min(0, "Experience cannot be negative.").max(1_000_000, "That is too much experience."),
    deadline: z.preprocess(emptyToUndefined, z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Pick a date from the calendar.").optional()),
    urgent: z.preprocess((value) => value === true || value === "on" || value === "true", z.boolean()),
    icon: z.enum(QUEST_ICONS),
  })
  .refine((data) => data.maxPartySize >= data.minPartySize, {
    message: "The party limit cannot be smaller than the minimum.",
    path: ["maxPartySize"],
  });

export type CreateQuestInput = z.infer<typeof createQuestSchema>;
