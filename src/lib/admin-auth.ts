import { createHmac, timingSafeEqual } from "node:crypto";

export const ADMIN_SESSION_COOKIE = "securexpress_admin_session";
const SESSION_DURATION_SECONDS = 60 * 60 * 8;

function sessionSecret() {
  return process.env.ADMIN_SESSION_SECRET;
}

function signature(payload: string, secret: string) {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

export function createAdminSession() {
  const secret = sessionSecret();
  if (!secret) throw new Error("ADMIN_SESSION_SECRET is not configured");

  const payload = Buffer.from(
    JSON.stringify({ expiresAt: Math.floor(Date.now() / 1000) + SESSION_DURATION_SECONDS }),
  ).toString("base64url");

  return `${payload}.${signature(payload, secret)}`;
}

export function isValidAdminSession(token?: string) {
  const secret = sessionSecret();
  if (!secret || !token) return false;

  const [payload, providedSignature, ...extra] = token.split(".");
  if (!payload || !providedSignature || extra.length > 0) return false;

  const expected = Buffer.from(signature(payload, secret));
  const provided = Buffer.from(providedSignature);
  if (expected.length !== provided.length || !timingSafeEqual(expected, provided)) return false;

  try {
    const data: unknown = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    return (
      typeof data === "object" &&
      data !== null &&
      "expiresAt" in data &&
      typeof data.expiresAt === "number" &&
      data.expiresAt > Math.floor(Date.now() / 1000)
    );
  } catch {
    return false;
  }
}

export function isValidAdminPassword(password: unknown) {
  const configuredPassword = process.env.ADMIN_PASSWORD;
  if (typeof password !== "string" || !configuredPassword) return false;

  const providedHash = createHmac("sha256", "securexpress-admin-password")
    .update(password)
    .digest();
  const configuredHash = createHmac("sha256", "securexpress-admin-password")
    .update(configuredPassword)
    .digest();
  return timingSafeEqual(providedHash, configuredHash);
}

export const ADMIN_SESSION_DURATION_SECONDS = SESSION_DURATION_SECONDS;
