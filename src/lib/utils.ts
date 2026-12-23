import crypto from "crypto";

export const EMOTIONS = [
  { value: "love", label: "Love", emoji: "🥰", mood: "love" },
  { value: "friendship", label: "Friendship", emoji: "🤝", mood: "happy" },
  { value: "family", label: "Family", emoji: "🏡", mood: "calm" },
  { value: "loneliness", label: "Loneliness", emoji: "🌧️", mood: "sad" },
  { value: "happiness", label: "Happiness", emoji: "😄", mood: "happy" },
  { value: "overthinking", label: "Overthinking", emoji: "🌀", mood: "scared" },
  { value: "expectations", label: "Expectations", emoji: "🎈", mood: "scared" },
  { value: "self_respect", label: "Self-respect", emoji: "🔥", mood: "angry" },
  { value: "life_experiences", label: "Life experiences", emoji: "🌿", mood: "calm" },
  { value: "unspoken_thoughts", label: "Unspoken thoughts", emoji: "💭", mood: "sad" },
  { value: "other", label: "Other", emoji: "✨", mood: "calm" },
] as const;

export type EmotionValue = (typeof EMOTIONS)[number]["value"];

export function emotionMeta(v: string) {
  return EMOTIONS.find((e) => e.value === v) ?? EMOTIONS[EMOTIONS.length - 1];
}

export function makePublicId() {
  return "SP-" + crypto.randomBytes(4).toString("hex").toUpperCase();
}

export function makeAccessKey() {
  return crypto.randomBytes(12).toString("base64url");
}

export function hashKey(key: string) {
  return crypto.createHash("sha256").update(key).digest("hex");
}

export function safeText(v: unknown, max: number) {
  return String(v ?? "").trim().slice(0, max);
}

export function formatDate(d: Date | string) {
  const date = typeof d === "string" ? new Date(d) : d;
  return date.toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" });
}

export function statusLabel(s: string) {
  const map: Record<string, string> = {
    received: "Received",
    in_review: "In review",
    replied: "Perspective sent",
    published: "Published",
  };
  return map[s] || s;
}
