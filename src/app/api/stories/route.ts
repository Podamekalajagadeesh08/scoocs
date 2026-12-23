import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  const subs = await prisma.submission.findMany({
    where: { consent: { status: "approved" } },
    orderBy: { createdAt: "desc" },
    take: 30,
    include: { consent: true },
  });
  return NextResponse.json(
    subs.map((s) => ({
      publicId: s.publicId,
      emotion: s.emotion,
      title: s.title,
      story: s.consent?.publicText || "",
      createdAt: s.createdAt,
    }))
  );
}
