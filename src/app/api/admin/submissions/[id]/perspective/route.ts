import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/admin";
import { perspectiveSchema } from "@/lib/validate";

export async function POST(req: Request, { params }: { params: { id: string } }) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const sub = await prisma.submission.findUnique({ where: { publicId: params.id.toUpperCase() } });
  if (!sub) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const body = await req.json().catch(() => null);
  const parsed = perspectiveSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid input." }, { status: 400 });
  const p = await prisma.perspective.upsert({
    where: { submissionId: sub.id },
    update: { content: parsed.data.content },
    create: { submissionId: sub.id, content: parsed.data.content },
  });
  await prisma.submission.update({ where: { id: sub.id }, data: { status: "replied" } });
  return NextResponse.json(p);
}
