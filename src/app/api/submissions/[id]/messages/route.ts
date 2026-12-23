import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashKey } from "@/lib/utils";
import { messageSchema } from "@/lib/validate";
import { notifyNewReply } from "@/lib/notify";

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const url = new URL(req.url);
  const key = (url.searchParams.get("key") || "").trim();
  if (!key) return NextResponse.json({ error: "Not found." }, { status: 404 });
  const sub = await prisma.submission.findFirst({
    where: { publicId: params.id.toUpperCase(), accessKeyHash: hashKey(key) },
  });
  if (!sub) return NextResponse.json({ error: "Not found." }, { status: 404 });
  const body = await req.json().catch(() => null);
  const parsed = messageSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid input." }, { status: 400 });
  const msg = await prisma.message.create({
    data: { submissionId: sub.id, sender: "user", content: parsed.data.content },
    select: { id: true, sender: true, content: true, createdAt: true },
  });
  if (sub.status === "received") await prisma.submission.update({ where: { id: sub.id }, data: { status: "in_review" } });
  await notifyNewReply({ publicId: sub.publicId, content: parsed.data.content });
  return NextResponse.json(msg, { status: 201 });
}
