import { randomBytes } from "node:crypto";
import { getDb } from "@/lib/db";

export type Link = {
  code: string;
  destination: string;
  created_at: Date;
  expires_at: Date | null;
  click_count: string;
};

export type Expiration = "never" | "1d" | "7d" | "30d";

const expirationMilliseconds: Record<Exclude<Expiration, "never">, number> = {
  "1d": 24 * 60 * 60 * 1000,
  "7d": 7 * 24 * 60 * 60 * 1000,
  "30d": 30 * 24 * 60 * 60 * 1000,
};

function createCode() {
  // Base64url is URL-safe. Eleven characters gives about 66 random bits.
  return randomBytes(9).toString("base64url").slice(0, 11);
}

export function validateDestination(value: unknown): string | null {
  if (typeof value !== "string" || value.length > 2048) return null;
  try {
    const url = new URL(value.trim());
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    if (!url.hostname || url.username || url.password) return null;
    return url.toString();
  } catch {
    return null;
  }
}

export async function createLink(destination: string, expiresIn: Expiration = "never"): Promise<Link> {
  const expiresAt = expiresIn === "never"
    ? null
    : new Date(Date.now() + expirationMilliseconds[expiresIn]);
  // A unique index is the final collision guard. Retry with a fresh code if needed.
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const result = await getDb().query<Link>(
        `INSERT INTO links (code, destination, expires_at)
         VALUES ($1, $2, $3)
         RETURNING code, destination, created_at, expires_at, click_count`,
        [createCode(), destination, expiresAt],
      );
      return result.rows[0];
    } catch (error) {
      if ((error as { code?: string }).code !== "23505" || attempt === 2) throw error;
    }
  }
  throw new Error("Could not allocate a unique short code");
}

export async function findAndCountClick(code: string): Promise<string | null> {
  const result = await getDb().query<{ destination: string }>(
    `UPDATE links
     SET click_count = click_count + 1
     WHERE code = $1 AND (expires_at IS NULL OR expires_at > now())
     RETURNING destination`,
    [code],
  );
  return result.rows[0]?.destination ?? null;
}
