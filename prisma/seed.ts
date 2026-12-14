// prisma/seed.ts
import { PrismaClient, type QuestIcon, type QuestStatus, type Rank } from "@prisma/client";
import { DEMO_PASSWORD } from "../src/server/auth/demo";
import { hashPassword } from "../src/server/auth/password";

const prisma = new PrismaClient();

const CHIN = "chin@guild.dev";

interface SeedQuest {
  title: string;
  description: string;
  requiredRank: Rank;
  difficulty: number;
  minPartySize: number;
  maxPartySize: number;
  rewardGold: number;
  rewardExp: number;
  deadline: string;
  urgent?: boolean;
  status?: QuestStatus;
  icon: QuestIcon;
  members: string[]; // emails; the first one is the party leader
}

const QUESTS: SeedQuest[] = [
  {
    title: "Dragon Nest Investigation", icon: "flame", urgent: true, status: "ACCEPTED", requiredRank: "S", difficulty: 5,
    description: "A dragon has been spotted near the northern volcano. Confirm the nest location and report back alive.",
    minPartySize: 3, maxPartySize: 5, rewardGold: 5000, rewardExp: 2000, deadline: "2026-12-31",
    members: ["alice@guild.dev", "eve@guild.dev"],
  },
  {
    title: "Demon Army Scouts", icon: "skull", requiredRank: "S", difficulty: 5,
    description: "Eliminate the scouting party near the border fortress before they report back.",
    minPartySize: 4, maxPartySize: 6, rewardGold: 7000, rewardExp: 2600, deadline: "2027-01-15",
    members: [],
  },
  {
    title: "Sunken Ruins Escort", icon: "column", status: "ACCEPTED", requiredRank: "A", difficulty: 4,
    description: "Escort a team of scholars into the sunken ruins. Three days. A healer is strongly recommended.",
    minPartySize: 3, maxPartySize: 4, rewardGold: 2400, rewardExp: 900, deadline: "2026-12-20",
    members: ["bob@guild.dev"],
  },
  {
    title: "Goblin King Subjugation", icon: "helm", status: "ACCEPTED", requiredRank: "B", difficulty: 3,
    description: "A goblin army has appeared near the northern village. Beware of night raids.",
    minPartySize: 3, maxPartySize: 5, rewardGold: 1000, rewardExp: 500, deadline: "2026-12-31",
    members: ["bob@guild.dev", "alice@guild.dev"],
  },
  {
    title: "Silver Wolf Pack", icon: "bow", status: "ACCEPTED", requiredRank: "C", difficulty: 2,
    description: "Silver wolves keep attacking merchant caravans. Drive them away from the main road.",
    minPartySize: 2, maxPartySize: 3, rewardGold: 600, rewardExp: 260, deadline: "2026-12-18",
    members: ["david@guild.dev"],
  },
  {
    title: "Bridge Toll Bandits", icon: "sword", status: "RUNNING", requiredRank: "C", difficulty: 2,
    description: "Bandits are charging illegal tolls at the old stone bridge. Make them stop.",
    minPartySize: 2, maxPartySize: 3, rewardGold: 450, rewardExp: 200, deadline: "2026-12-22",
    members: ["david@guild.dev", CHIN],
  },
  {
    title: "Cellar Rat Extermination", icon: "bow", status: "REVIEW", requiredRank: "F", difficulty: 1,
    description: "The tavern cellar is overrun with giant rats. Report to the guild master when done.",
    minPartySize: 1, maxPartySize: 2, rewardGold: 120, rewardExp: 60, deadline: "2026-12-12",
    members: ["david@guild.dev"],
  },
  {
    title: "Lost Cat Search", icon: "leaf", status: "CLEARED", requiredRank: "F", difficulty: 1,
    description: "The baker's cat has been missing for three days. Last seen near the east gate.",
    minPartySize: 1, maxPartySize: 1, rewardGold: 40, rewardExp: 20, deadline: "2026-12-05",
    members: [CHIN],
  },
  {
    title: "Moonleaf Gathering", icon: "leaf", requiredRank: "F", difficulty: 1,
    description: "Collect ten moonleaf herbs from the forest outside the city. Perfect for first-timers.",
    minPartySize: 1, maxPartySize: 2, rewardGold: 80, rewardExp: 40, deadline: "2026-12-15",
    members: [],
  },
];

async function main() {
  // Development seed: wipe and recreate. Never run this against production data.
  await prisma.session.deleteMany();
  await prisma.loginFailure.deleteMany();
  await prisma.questActivity.deleteMany();
  await prisma.questMember.deleteMany();
  await prisma.quest.deleteMany();
  await prisma.guildMember.deleteMany();
  await prisma.guild.deleteMany();
  await prisma.user.deleteMany();

  const people = [
    { email: "alice@guild.dev", name: "Alice", rank: "S" as Rank, role: "MASTER" as const },
    { email: "eve@guild.dev", name: "Eve", rank: "S" as Rank, role: "LEADER" as const },
    { email: "bob@guild.dev", name: "Bob", rank: "A" as Rank, role: "ADVENTURER" as const },
    { email: CHIN, name: "Chin", rank: "B" as Rank, role: "ADVENTURER" as const },
    { email: "david@guild.dev", name: "David", rank: "C" as Rank, role: "ADVENTURER" as const },
  ];

  const guild = await prisma.guild.create({ data: { name: "Dawnbreak Guild" } });

  const passwordHash = await hashPassword(DEMO_PASSWORD);
  const userIdByEmail = new Map<string, string>();
  for (const p of people) {
    const user = await prisma.user.create({ data: { email: p.email, name: p.name, rank: p.rank, passwordHash } });
    userIdByEmail.set(p.email, user.id);
    await prisma.guildMember.create({ data: { guildId: guild.id, userId: user.id, role: p.role } });
  }

  for (const q of QUESTS) {
    await prisma.quest.create({
      data: {
        guildId: guild.id,
        title: q.title,
        description: q.description,
        requiredRank: q.requiredRank,
        difficulty: q.difficulty,
        minPartySize: q.minPartySize,
        maxPartySize: q.maxPartySize,
        rewardGold: q.rewardGold,
        rewardExp: q.rewardExp,
        deadline: new Date(q.deadline),
        urgent: q.urgent ?? false,
        status: q.status ?? "POSTED",
        icon: q.icon,
        members: {
          create: q.members.map((email, i) => ({ userId: userIdByEmail.get(email)!, isLeader: i === 0 })),
        },
      },
    });
  }

  console.log(`Seeded guild "${guild.name}" with ${people.length} adventurers and ${QUESTS.length} quests.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
