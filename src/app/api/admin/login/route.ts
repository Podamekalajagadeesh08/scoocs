import { NextResponse } from "next/server";
import { adminCookieOptions, makeAdminToken } from "@/lib/admin";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const password = String(body?.password || "");
  const expected = process.env.ADMIN_PASSWORD || "";
  if (!expected || password !== expected) {
    return NextResponse.json({ error: "Invalid password." }, { status: 401 });
  }
  const res = NextResponse.json({ ok: true });
  const opt = adminCookieOptions();
  res.cookies.set(opt.name, makeAdminToken(), opt);
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set("sp_admin", "", { path: "/", maxAge: 0 });
  return res;
}
