import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/admin";

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const items = await prisma.submission.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { messages: true } }, perspective: { select: { id: true } }, consent: { select: { status: true } } },
  });
  return NextResponse.json(items.map((s) => ({
    publicId: s.publicId, title: s.title, emotion: s.emotion, description: s.description,
    nickname: s.nickname, instagram: s.instagram, visibility: s.visibility, status: s.status,
    createdAt: s.createdAt, messageCount: s._count.messages, hasPerspective: !!s.perspective, consentStatus: s.consent?.status ?? null,
  })));
}
