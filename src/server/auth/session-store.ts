import { createHash, randomBytes } from "node:crypto";
import { db } from "../db";
import { Rank } from "@/domain/quest/types";

export const SESSION_DAYS = 30;

const hashToken = (token: string): string =>
  createHash("sha256").update(token).digest("hex");

export async function createSessionRecord(
  userId: string,
): Promise<{ token: string; expiresAt: Date }> {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  await db.session.create({
    data: { tokenHash: hashToken(token), userId, expiresAt },
  });
  return { token, expiresAt };
}

export interface SessionUser {
  id: string;
  name: string;
  rank: Rank;
}

export async function findSessionUser(
  token: string,
): Promise<SessionUser | null> {
  const session = await db.session.findUnique({
    where: { tokenHash: hashToken(token) },
    include: { user: { select: { id: true, name: true, rank: true } } },
  });
  if (!session) {
    return null;
  }
  if (session.expiresAt <= new Date()) {
    await db.session
      .delete({ where: { id: session.id } })
      .catch(() => undefined);
    return null;
  }
  return session.user;
}

export async function deleteSessionRecord(token: string): Promise<void> {
  await db.session.deleteMany({ where: { tokenHash: hashToken(token) } });
}
