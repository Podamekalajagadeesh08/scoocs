import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/admin";
import { consentSchema } from "@/lib/validate";

export async function POST(req: Request, { params }: { params: { id: string } }) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const sub = await prisma.submission.findUnique({ where: { publicId: params.id.toUpperCase() } });
  if (!sub) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const body = await req.json().catch(() => null);
  const parsed = consentSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid input." }, { status: 400 });
  const c = await prisma.consentRequest.upsert({
    where: { submissionId: sub.id },
    update: { publicText: parsed.data.publicText, caption: parsed.data.caption || "", status: "pending", respondedAt: null },
    create: { submissionId: sub.id, publicText: parsed.data.publicText, caption: parsed.data.caption || "", status: "pending" },
  });
  return NextResponse.json(c);
}
