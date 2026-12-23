import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createSubmissionSchema } from "@/lib/validate";
import { emotionMeta, hashKey, makeAccessKey, makePublicId } from "@/lib/utils";
import { notifyNewSubmission } from "@/lib/notify";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = createSubmissionSchema.safeParse(body);
  if (!parsed.success) {
    const msg = parsed.error.issues[0]?.message || "Invalid input.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
  const d = parsed.data;
  const emotion = emotionMeta(d.emotion).value;
  const accessKey = makeAccessKey();
  const submission = await prisma.submission.create({
    data: {
      publicId: makePublicId(),
      accessKeyHash: hashKey(accessKey),
      title: d.title || "",
      emotion,
      description: d.description,
      nickname: d.nickname || "",
      instagram: d.instagram || "",
      visibility: d.visibility,
      status: "received",
    },
    select: { publicId: true, emotion: true, description: true, visibility: true, createdAt: true, title: true, nickname: true, instagram: true },
  });
  await notifyNewSubmission(submission);
  return NextResponse.json({ ...submission, accessKey }, { status: 201 });
}
