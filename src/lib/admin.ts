import crypto from "crypto";
import { cookies } from "next/headers";

const COOKIE = "sp_admin";

function secret() {
  return process.env.ADMIN_SESSION_SECRET || "dev-secret-change-me";
}

export function makeAdminToken() {
  const ts = Date.now().toString();
  const sig = crypto.createHmac("sha256", secret()).update(ts).digest("hex");
  return `${ts}.${sig}`;
}

export function verifyAdminToken(token?: string | null) {
  if (!token) return false;
  const [ts, sig] = token.split(".");
  if (!ts || !sig) return false;
  const expected = crypto.createHmac("sha256", secret()).update(ts).digest("hex");
  try {
    const ok = crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
    const age = Date.now() - Number(ts);
    return ok && age > 0 && age < 1000 * 60 * 60 * 24 * 7;
  } catch {
    return false;
  }
}

export async function isAdmin() {
  const c = await cookies();
  return verifyAdminToken(c.get(COOKIE)?.value);
}

export function adminCookieOptions() {
  return {
    name: COOKIE,
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  };
}
