import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashKey } from "@/lib/utils";

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const url = new URL(req.url);
  const key = (url.searchParams.get("key") || "").trim();
  if (!key) return NextResponse.json({ error: "Not found." }, { status: 404 });
  const sub = await prisma.submission.findFirst({
    where: { publicId: params.id.toUpperCase(), accessKeyHash: hashKey(key) },
    include: { consent: true },
  });
  if (!sub || !sub.consent) return NextResponse.json({ error: "Not found." }, { status: 404 });
  const body = await req.json().catch(() => ({}));
  const action = String(body?.action || "");
  const map: Record<string, string> = { approve: "approved", decline: "declined", revoke: "revoked" };
  const status = map[action];
  if (!status) return NextResponse.json({ error: "Invalid action." }, { status: 400 });
  const consent = await prisma.consentRequest.update({
    where: { id: sub.consent.id },
    data: { status, respondedAt: new Date() },
    select: { status: true, respondedAt: true },
  });
  if (status === "approved") {
    await prisma.submission.update({ where: { id: sub.id }, data: { status: "published", visibility: "public_request" } });
  }
  return NextResponse.json(consent);
}
