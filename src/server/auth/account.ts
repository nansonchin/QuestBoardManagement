import { randomUUID } from "node:crypto";
import { hashPassword, verifyPassword } from "./password";
import { db } from "../db";
import { Prisma } from "@prisma/client";

const FAILURE_WINDOW_MS = 10 * 60 * 1000;
const MAX_FAILURES = 5;

const normalizeEmail = (email: string) => email.trim().toLowerCase();

let dummyHash: Promise<string> | undefined;
const getDummyHash = () => (dummyHash ??= hashPassword(randomUUID()));

export type RegisterResult =
  | { ok: true; userId: string }
  | { ok: false; code: "EMAIL_TAKEN"; message: string };

export async function registerUser(input: {
  name: string;
  email: string;
  password: string;
  guildId: string;
}): Promise<RegisterResult> {
  const passwordHash = await hashPassword(input.password);

  try {
    const user = await db.$transaction(async (tx) => {
      const created = await tx.user.create({
        data: {
          name: input.name,
          email: normalizeEmail(input.email),
          passwordHash,
          rank: "F",
        },
      });
      await tx.guildMember.create({
        data: {
          guildId: input.guildId,
          userId: created.id,
          role: "ADVENTURER",
        },
      });
      return created;
    });
    return { ok: true, userId: user.id };
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return {
        ok: false,
        code: "EMAIL_TAKEN",
        message: "That email is already registered.",
      };
    }
    throw error;
  }
}

export type AuthenticateResult =
  | { ok: true; userId: string }
  | {
      ok: false;
      code: "INVALID_CREDENTIALS" | "TOO_MANY_ATTEMPTS";
      message: string;
    };

export async function authenticate(input: {
  email: string;
  password: string;
}): Promise<AuthenticateResult> {
  const email = normalizeEmail(input.email);

  const recentFailures = await db.loginFailure.count({
    where: {
      email,
      createdAt: { gte: new Date(Date.now() - FAILURE_WINDOW_MS) },
    },
  });

  if (recentFailures >= MAX_FAILURES) {
    return {
      ok: false,
      code: "TOO_MANY_ATTEMPTS",
      message:
        "Too many failed attempts. Please wait a few minutes and try again.",
    };
  }

  const user = await db.user.findUnique({ where: { email } });
  const valid = await verifyPassword(
    input.password,
    user?.passwordHash ?? (await getDummyHash()),
  );

  if (!user || !user.passwordHash || !valid) {
    await db.loginFailure.create({ data: { email } });
    return {
      ok: false,
      code: "INVALID_CREDENTIALS",
      message: "That email and password do not match.",
    };
  }

  await db.loginFailure.deleteMany({ where: { email } });
  return { ok: true, userId: user.id };
}
