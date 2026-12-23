import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/admin";
import { messageSchema } from "@/lib/validate";

export async function POST(req: Request, { params }: { params: { id: string } }) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const sub = await prisma.submission.findUnique({ where: { publicId: params.id.toUpperCase() } });
  if (!sub) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const body = await req.json().catch(() => null);
  const parsed = messageSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid input." }, { status: 400 });
  const msg = await prisma.message.create({
    data: { submissionId: sub.id, sender: "admin", content: parsed.data.content },
    select: { id: true, sender: true, content: true, createdAt: true },
  });
  if (sub.status === "received") await prisma.submission.update({ where: { id: sub.id }, data: { status: "replied" } });
  return NextResponse.json(msg, { status: 201 });
}
