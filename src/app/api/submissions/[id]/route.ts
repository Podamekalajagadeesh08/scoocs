import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashKey } from "@/lib/utils";

function keyFrom(req: Request) {
  const url = new URL(req.url);
  return (url.searchParams.get("key") || "").trim();
}

async function getOwned(id: string, req: Request) {
  const key = keyFrom(req);
  if (!key) return null;
  return prisma.submission.findFirst({
    where: { publicId: id.toUpperCase(), accessKeyHash: hashKey(key) },
    include: {
      perspective: true,
      consent: true,
      messages: { orderBy: { createdAt: "asc" } },
    },
  });
}

export async function GET(req: Request, { params }: { params: { id: string } }) {
  const sub = await getOwned(params.id, req);
  if (!sub) return NextResponse.json({ error: "Not found." }, { status: 404 });
  return NextResponse.json({
    publicId: sub.publicId,
    title: sub.title,
    emotion: sub.emotion,
    description: sub.description,
    nickname: sub.nickname,
    visibility: sub.visibility,
    status: sub.status,
    createdAt: sub.createdAt,
    perspective: sub.perspective ? { content: sub.perspective.content, createdAt: sub.perspective.createdAt } : null,
    consent: sub.consent
      ? { status: sub.consent.status, publicText: sub.consent.publicText, caption: sub.consent.caption, respondedAt: sub.consent.respondedAt }
      : null,
    messages: sub.messages.map((m) => ({ id: m.id, sender: m.sender, content: m.content, createdAt: m.createdAt })),
  });
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  const sub = await getOwned(params.id, req);
  if (!sub) return NextResponse.json({ error: "Not found." }, { status: 404 });
  await prisma.submission.delete({ where: { id: sub.id } });
  return new NextResponse(null, { status: 204 });
}
