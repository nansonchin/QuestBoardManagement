-- CreateEnum
CREATE TYPE "Rank" AS ENUM ('F', 'E', 'D', 'C', 'B', 'A', 'S');

-- CreateEnum
CREATE TYPE "QuestStatus" AS ENUM ('POSTED', 'ACCEPTED', 'RUNNING', 'REVIEW', 'CLEARED');

-- CreateEnum
CREATE TYPE "QuestIcon" AS ENUM ('sword', 'helm', 'bow', 'leaf', 'column', 'flame', 'skull');

-- CreateEnum
CREATE TYPE "GuildRole" AS ENUM ('MASTER', 'LEADER', 'ADVENTURER', 'GUEST');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "rank" "Rank" NOT NULL DEFAULT 'F',
    "exp" INTEGER NOT NULL DEFAULT 0,
    "gold" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Guild" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Guild_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GuildMember" (
    "guildId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "role" "GuildRole" NOT NULL DEFAULT 'ADVENTURER',
    "joinedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "GuildMember_pkey" PRIMARY KEY ("guildId","userId")
);

-- CreateTable
CREATE TABLE "Quest" (
    "id" TEXT NOT NULL,
    "guildId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "requiredRank" "Rank" NOT NULL,
    "difficulty" INTEGER NOT NULL,
    "minPartySize" INTEGER NOT NULL DEFAULT 1,
    "maxPartySize" INTEGER NOT NULL DEFAULT 1,
    "rewardGold" INTEGER NOT NULL DEFAULT 0,
    "rewardExp" INTEGER NOT NULL DEFAULT 0,
    "deadline" TIMESTAMP(3),
    "status" "QuestStatus" NOT NULL DEFAULT 'POSTED',
    "urgent" BOOLEAN NOT NULL DEFAULT false,
    "icon" "QuestIcon" NOT NULL DEFAULT 'sword',
    "imageUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Quest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "QuestMember" (
    "questId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "isLeader" BOOLEAN NOT NULL DEFAULT false,
    "joinedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "QuestMember_pkey" PRIMARY KEY ("questId","userId")
);

-- CreateTable
CREATE TABLE "QuestActivity" (
    "id" TEXT NOT NULL,
    "questId" TEXT NOT NULL,
    "actorId" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "QuestActivity_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE INDEX "GuildMember_userId_idx" ON "GuildMember"("userId");

-- CreateIndex
CREATE INDEX "Quest_guildId_status_idx" ON "Quest"("guildId", "status");

-- CreateIndex
CREATE INDEX "QuestMember_userId_idx" ON "QuestMember"("userId");

-- CreateIndex
CREATE INDEX "QuestActivity_questId_createdAt_idx" ON "QuestActivity"("questId", "createdAt");

-- AddForeignKey
ALTER TABLE "GuildMember" ADD CONSTRAINT "GuildMember_guildId_fkey" FOREIGN KEY ("guildId") REFERENCES "Guild"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GuildMember" ADD CONSTRAINT "GuildMember_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Quest" ADD CONSTRAINT "Quest_guildId_fkey" FOREIGN KEY ("guildId") REFERENCES "Guild"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QuestMember" ADD CONSTRAINT "QuestMember_questId_fkey" FOREIGN KEY ("questId") REFERENCES "Quest"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QuestMember" ADD CONSTRAINT "QuestMember_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QuestActivity" ADD CONSTRAINT "QuestActivity_questId_fkey" FOREIGN KEY ("questId") REFERENCES "Quest"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QuestActivity" ADD CONSTRAINT "QuestActivity_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Quest" ADD CONSTRAINT "quest_party_size_valid" CHECK ("minPartySize" >= 1 AND "maxPartySize" >= "minPartySize");
ALTER TABLE "Quest" ADD CONSTRAINT "quest_difficulty_valid" CHECK ("difficulty" BETWEEN 1 AND 5);