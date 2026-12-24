"use client";
import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { EMOTIONS } from "@/lib/utils";
import { Buddy, Heart } from "@/components/Doodles";
import StoryThankYou from "@/components/StoryThankYou";

const MOOD_MAP: Record<string, string> = { love: "love", friendship: "happy", family: "calm", loneliness: "sad", happiness: "happy", overthinking: "scared", expectations: "scared", self_respect: "angry", life_experiences: "calm", unspoken_thoughts: "sad", other: "calm" };

export default function ShareClient() {
  const params = useSearchParams();
  const prompt = params.get("prompt") || "";
  const feeling = params.get("feeling") || "";
  const initialEmotion = EMOTIONS.some((e) => e.value === feeling) ? feeling : "unspoken_thoughts";
  const initialDesc = useMemo(() => {
    if (prompt) return `It happened when... ${prompt}\n\nI was feeling...\n\nWhat I never told anyone...`;
    if (feeling) return "It happened when...\n\nI was feeling...\n\nWhat I never told anyone...";
    return "";
  }, [prompt, feeling]);

  const [form, setForm] = useState({
    title: "", emotion: initialEmotion, description: initialDesc,
    nickname: "", instagram: "", visibility: "private" as "private" | "public_request", confirmReal: false,
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{ publicId: string; accessKey: string; description: string } | null>(null);

  const mood = (MOOD_MAP[form.emotion] || "calm") as "happy" | "calm" | "love" | "sad" | "angry" | "scared";
  function set<K extends keyof typeof form>(k: K, v: (typeof form)[K]) { setForm((f) => ({ ...f, [k]: v })); }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (form.description.trim().length < 20) return setError("Please share a little more (at least 20 characters). Real-life moments only.");
    if (!form.confirmReal) return setError("Please confirm this really happened to you.");
    setSubmitting(true);
    try {
      const r = await fetch("/api/submissions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || "Something went wrong.");
      setResult({ publicId: data.publicId, accessKey: data.accessKey, description: data.description });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally { setSubmitting(false); }
  }

  if (result) {
    return (
      <div className="form-wrap">
        <div className="narrow">
          <div className="form-card" style={{ position: "relative", overflow: "hidden" }}>
            <StoryThankYou
              mood={mood}
              publicId={result.publicId}
              accessKey={result.accessKey}
              description={result.description}
              onShareAnother={() => { setResult(null); setError(""); setForm({ title: "", emotion: "unspoken_thoughts", description: "", nickname: "", instagram: "", visibility: "private", confirmReal: false }); }}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="form-wrap">
      <div className="container">
        <div className="page-hero share-hero">
          <div className="share-hero-copy">
            <span className="eyebrow">Share what really happened</span>
            <h1>No name. Just your moment.</h1>
            <p>Write in your own words. Real-life moments only. You’ll get a private key to come back for replies.</p>
          </div>
          <div className="share-hero-art doodle-float" aria-hidden="true"><Buddy mood={mood} size={92} /></div>
        </div>

        <div className="share-layout">
          <div className="form-card">
            <form onSubmit={submit}>
              <div className="form-grid">
                <div className="field">
                  <label htmlFor="emotion">Feeling</label>
                  <select id="emotion" className="select" value={form.emotion} onChange={(e) => set("emotion", e.target.value)}>
                    {EMOTIONS.map((c) => <option key={c.value} value={c.value}>{c.label} {c.emoji}</option>)}
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="title">Title <span className="muted" style={{ fontWeight: 400 }}>(optional)</span></label>
                  <input id="title" className="input" value={form.title} onChange={(e) => set("title", e.target.value)} placeholder="A small name for this moment" maxLength={160} />
                </div>
              </div>

              <div className="field">
                <label htmlFor="desc">Your story</label>
                <textarea id="desc" className="textarea" value={form.description} onChange={(e) => set("description", e.target.value)} placeholder="Need a start? It happened when… I was feeling… What I never told anyone…" maxLength={5000} required />
                <span className="hint">{form.description.length} / 5000 (minimum 20). Real-life moments only.</span>
              </div>

              <div className="form-grid">
                <div className="field">
                  <label htmlFor="nick">Nickname <span className="muted" style={{ fontWeight: 400 }}>(optional)</span></label>
                  <input id="nick" className="input" value={form.nickname} onChange={(e) => set("nickname", e.target.value)} placeholder="How should we call you?" maxLength={60} />
                </div>
                <div className="field">
                  <label htmlFor="ig">Instagram <span className="muted" style={{ fontWeight: 400 }}>(optional)</span></label>
                  <input id="ig" className="input" value={form.instagram} onChange={(e) => set("instagram", e.target.value)} placeholder="@yourname (only if you want)" maxLength={60} />
                </div>
              </div>

              <div className="field" style={{ marginBottom: 8 }}>
                <label className="check-row">
                  <input type="checkbox" checked={form.visibility === "public_request"} onChange={(e) => set("visibility", e.target.checked ? "public_request" : "private")} />
                  <span>I’m open to this being shared anonymously as a public story <span className="muted" style={{ fontWeight: 400 }}>(we’ll still ask for your permission first)</span></span>
                </label>
              </div>

              <div className="field">
                <label className="check-row">
                  <input type="checkbox" checked={form.confirmReal} onChange={(e) => set("confirmReal", e.target.checked)} />
                  <span>I confirm this really happened to me. It’s not fiction, AI-written, or poetry.</span>
                </label>
              </div>

              {error && <div className="notice notice-error">{error}</div>}

              <div className="form-actions">
                <button className="btn btn-primary" type="submit" disabled={submitting}>{submitting ? "Sending safely..." : "Send your story"}</button>
                <span className="small">Anonymous. No account needed.</span>
              </div>
            </form>
          </div>

          <aside className="share-aside" aria-label="Sharing notes">
            <div className="mini-card">
              <h3>What happens next</h3>
              <ul className="mini-list">
                <li>Your story is saved privately.</li>
                <li>You get a private key to return for replies.</li>
                <li>We only publish with your clear permission.</li>
              </ul>
            </div>
            <div className="mini-card">
              <h3>A small reminder</h3>
              <p>You don’t need perfect words. Write it the way you remember it — messy, simple, honest.</p>
            </div>
          </aside>
        </div>

        <p className="small" style={{ marginTop: 18, textAlign: "center" }}>
          <span aria-hidden="true" style={{ marginRight: 6 }}><Heart size={14} /></span>
          Your story is private by default. We never share anything without your permission.
        </p>
      </div>
    </div>
  );
}
