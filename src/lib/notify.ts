import { emotionMeta } from "@/lib/utils";

type SubmissionPayload = {
  publicId: string;
  emotion: string;
  title: string;
  description: string;
  nickname: string;
  instagram: string;
  visibility: string;
};

type ReplyPayload = {
  publicId: string;
  content: string;
};

function toAddress() {
  return process.env.NOTIFY_EMAIL || "radhak3125@gmail.com";
}

async function sendEmail(subject: string, text: string) {
  const key = process.env.RESEND_API_KEY;
  const to = toAddress();
  const from = process.env.NOTIFY_FROM || "scooos.perspective <onboarding@resend.dev>";
  if (!key) {
    console.warn("[notify] RESEND_API_KEY not set; skipped email to", to);
    return;
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ from, to: [to], subject, text }),
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    console.error("[notify] email failed", res.status, body);
  }
}

export async function notifyNewSubmission(s: SubmissionPayload) {
  const meta = emotionMeta(s.emotion);
  const subject = `New story (${meta.label}) — ${s.publicId}`;
  const text = [
    "A new story was shared on scooos.perspective.",
    "",
    `ID: ${s.publicId}`,
    `Feeling: ${meta.label} ${meta.emoji}`,
    `Title: ${s.title || "(none)"}`,
    `Nickname: ${s.nickname || "(anonymous)"}`,
    `Instagram: ${s.instagram || "(not shared)"}`,
    `Visibility: ${s.visibility}`,
    "",
    "Message:",
    s.description,
    "",
    "—",
    "Open your admin inbox to reply: /admin",
  ].join("\n");
  try {
    await sendEmail(subject, text);
  } catch (e) {
    console.error("[notify] submission email error", e);
  }
}

export async function notifyNewReply(r: ReplyPayload) {
  const subject = `New reply on ${r.publicId}`;
  const text = [
    "Someone replied to their story on scooos.perspective.",
    "",
    `Submission: ${r.publicId}`,
    "",
    "Reply:",
    r.content,
    "",
    "—",
    "Open your admin inbox to respond: /admin",
  ].join("\n");
  try {
    await sendEmail(subject, text);
  } catch (e) {
    console.error("[notify] reply email error", e);
  }
}
