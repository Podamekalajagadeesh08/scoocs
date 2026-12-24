"use client";
import { useMemo, useState } from "react";
import { EMOTIONS, emotionMeta } from "@/lib/utils";
import { Buddy, Cloud, Flower, Heart, Leaf, Note, Sparkle } from "@/components/Doodles";
import StoryThankYou from "@/components/StoryThankYou";
import Tilt from "@/components/Tilt";

const PROMPTS = [
  "I felt lonely",
  "My first salary",
  "Missing home",
  "Being told \"you can't\"",
  "Finally forgiving someone",
  "A parent's quiet sacrifice",
  "Walking into the interview",
  "Starting over",
  "A friend who stayed",
];

const MOOD_MAP: Record<string, string> = { love: "love", friendship: "happy", family: "calm", loneliness: "sad", happiness: "happy", overthinking: "scared", expectations: "scared", self_respect: "angry", life_experiences: "calm", unspoken_thoughts: "sad", other: "calm" };
type Mood = "happy" | "calm" | "love" | "sad" | "angry" | "scared";

const DEMO_STORIES = [
  { title: "A small seat at the table", emotion: "family", text: "No one said much, but my father quietly saved the best piece for me. I realized love was in the small things all along." },
  { title: "After the interview", emotion: "life_experiences", text: "I walked out shaking, sure I failed. Two days later I got the call — and cried on the bus like a kid." },
  { title: "The message I never sent", emotion: "unspoken_thoughts", text: "I typed ‘I miss you’ a hundred times and deleted it. Some feelings just want to be felt, not delivered." },
];

export default function Home() {
  const [feeling, setFeeling] = useState<string>("other");
  const [prompt, setPrompt] = useState("");
  const [form, setForm] = useState({ title: "", emotion: "other", description: "", nickname: "", visibility: "private" as "private" | "public_request", confirmReal: false });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{ publicId: string; accessKey: string; description: string } | null>(null);

  const mood = (MOOD_MAP[form.emotion] || "calm") as Mood;
  const heroMood = (emotionMeta(feeling).mood as Mood) || "happy";
  const selectedMeta = emotionMeta(feeling);

  const starter = useMemo(() => (prompt ? `It happened when... ${prompt}\n\nI was feeling...\n\nWhat I never told anyone...` : ""), [prompt]);
  function set<K extends keyof typeof form>(k: K, v: (typeof form)[K]) { setForm((f) => ({ ...f, [k]: v })); }

  function pickFeeling(v: string) {
    setFeeling(v);
    setForm((f) => ({ ...f, emotion: v, description: f.description.trim() ? f.description : "It happened when...\n\nI was feeling...\n\nWhat I never told anyone..." }));
    document.getElementById("share")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  function pickPrompt(p: string) {
    setPrompt(p);
    setForm((f) => ({ ...f, description: f.description.trim() ? f.description : `It happened when... ${p}\n\nI was feeling...\n\nWhat I never told anyone...` }));
    document.getElementById("share")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setError("");
    if (form.description.trim().length < 20) return setError("Please share a little more (at least 20 characters).");
    if (!form.confirmReal) return setError("Please confirm this really happened to you.");
    setSubmitting(true);
    try {
      const r = await fetch("/api/submissions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || "Something went wrong.");
      setResult({ publicId: data.publicId, accessKey: data.accessKey, description: data.description });
    } catch (err: unknown) { setError(err instanceof Error ? err.message : "Something went wrong."); }
    finally { setSubmitting(false); }
  }

  return (
    <>
      <section className="hero" id="home">
        <div className="container hero-grid">
          <div className="hero-copy">
            <div className="hero-badge reveal-soft"><Sparkle size={16} /> a gentle corner of the internet</div>
            <span className="eyebrow reveal d1">Real moments. Real feelings.</span>
            <h1 className="reveal d2">Something you still carry? <em>Set it down here.</em></h1>
            <p className="lead reveal d3">A quiet, anonymous space for the stories you never told. We read with care and only share publicly with your clear permission.</p>
            <div className="hero-actions reveal d4">
              <a href="#share" className="btn btn-primary">Share your story</a>
              <a href="#stories" className="btn btn-secondary">Read stories</a>
            </div>
            <div className="hero-trust reveal d5" aria-label="trust points">
              <span>Anonymous</span><span>No account</span><span>Consent first</span>
            </div>
            <div className="hero-doodles" aria-hidden="true">
              <span className="d-buddy doodle-buddy"><Buddy mood={heroMood} size={132} /></span>
              <span className="d-cloud doodle-cloud"><Cloud size={58} /></span>
              <span className="d-cloud-1 doodle-cloud"><Cloud size={44} /></span>
              <span className="d-cloud-2 doodle-cloud"><Cloud size={36} /></span>
              <span className="d-flower doodle-flower"><Flower size={46} /></span>
              <span className="d-sparkle-1 doodle-sparkle"><Sparkle size={26} /></span>
              <span className="d-sparkle-2 doodle-sparkle"><Sparkle size={20} /></span>
              <span className="d-heart doodle-heart"><Heart size={26} /></span>
              <span className="d-heart-1 doodle-heart"><Heart size={24} /></span>
              <span className="d-heart-2 doodle-heart"><Heart size={20} /></span>
              <span className="d-heart-3 doodle-heart"><Heart size={18} /></span>
              <span className="d-heart-4 doodle-heart"><Heart size={16} /></span>
            </div>
          </div>

          <div className="hero-note reveal d3" style={{ animationName: "fadeUpTilt" }}>
            <span className="note-buddy doodle-buddy" aria-hidden="true"><Buddy mood={heroMood} size={58} /></span>
            <p className="quote">“Your story might be exactly what someone else needs to hear.”</p>
            <p>How are you feeling today?</p>
            <div className="pill-row" style={{ marginTop: 14 }}>
              {EMOTIONS.slice(0, 8).map((f) => (
                <button key={f.value} type="button" className={`pill ${feeling === f.value ? "active" : ""}`} onClick={() => pickFeeling(f.value)}>
                  {f.label} {f.emoji}
                </button>
              ))}
            </div>
            <p className="small" style={{ marginTop: 14, color: "var(--clay-deep)" }}>Selected: {selectedMeta.label} {selectedMeta.emoji}</p>
          </div>
        </div>
      </section>

      <section className="section section-soft" id="stories">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow"><span className="head-sparkle doodle-sparkle" aria-hidden="true"><Sparkle size={16} /></span> Little stories</span>
            <h2>Words that feel like home</h2>
            <p>Simple, honest moments — the kind we hold with care.</p>
          </div>
          <div className="grid-3">
            {DEMO_STORIES.map((s, i) => {
              const m = emotionMeta(s.emotion);
              const Doodle = i === 0 ? Heart : i === 1 ? Cloud : Flower;
              return (
                <Tilt className={`card story-card reveal d${i + 1}`} key={s.title} max={12} depth={32}>
                  <span className="card-doodle doodle-heart" aria-hidden="true"><Doodle size={48} /></span>
                  <div className="story-meta">{m.label} {m.emoji}</div>
                  <h3 style={{ fontSize: "1.35rem", marginBottom: 4 }}>{s.title}</h3>
                  <p className="story-text" style={{ fontSize: "1.2rem" }}>“{s.text}”</p>
                </Tilt>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section" id="how">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">How it works</span>
            <h2>Simple. Safe. Human.</h2>
          </div>
          <div className="grid-3">
            <Tilt className="card reveal d1" max={12} depth={28}><span className="card-doodle doodle-heart" aria-hidden="true"><Heart size={46} /></span><div className="card-icon" aria-hidden="true"><Heart size={20} /></div><span className="step">01</span><h3>Write</h3><p>Share a real moment, anonymously. No account needed.</p></Tilt>
            <Tilt className="card reveal d2" max={12} depth={28}><span className="card-doodle doodle-sparkle" aria-hidden="true"><Sparkle size={46} /></span><div className="card-icon" aria-hidden="true"><Sparkle size={20} /></div><span className="step">02</span><h3>Be heard</h3><p>Get a gentle human perspective in your private space.</p></Tilt>
            <Tilt className="card reveal d3" max={12} depth={28}><span className="card-doodle doodle-flower" aria-hidden="true"><Flower size={46} /></span><div className="card-icon" aria-hidden="true"><Leaf size={20} /></div><span className="step">03</span><h3>You choose</h3><p>Nothing goes public without your clear permission.</p></Tilt>
          </div>
        </div>
      </section>

      <section className="section section-soft" id="share">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Share your story</span>
            <h2>Say it in your own words</h2>
            <p>Pick a prompt, or just start writing. It’s private by default.</p>
          </div>

          <div className="share-layout">
            <div className="form-card reveal d1" style={{ animationName: "fadeUpTiltSoft" }}>
              {result ? (
                <StoryThankYou
                  mood={mood}
                  publicId={result.publicId}
                  accessKey={result.accessKey}
                  description={result.description}
                  onShareAnother={() => { setResult(null); setError(""); setForm({ title: "", emotion: feeling, description: "", nickname: "", visibility: "private", confirmReal: false }); }}
                />
              ) : (
                <form onSubmit={submit}>
                  <div className="form-grid">
                    <div className="field">
                      <label htmlFor="emotion">Feeling</label>
                      <select id="emotion" className="select" value={form.emotion} onChange={(e) => { set("emotion", e.target.value); setFeeling(e.target.value); }}>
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
                    <textarea id="desc" className="textarea" value={form.description} onChange={(e) => set("description", e.target.value)} placeholder={starter || "It happened when…\n\nI was feeling…\n\nWhat I never told anyone…"} maxLength={5000} required />
                    <span className="hint">{form.description.length} / 5000 (min 20). Real moments only.</span>
                  </div>
                  <div className="field">
                    <label htmlFor="nick">Nickname <span className="muted" style={{ fontWeight: 400 }}>(optional)</span></label>
                    <input id="nick" className="input" value={form.nickname} onChange={(e) => set("nickname", e.target.value)} placeholder="How should we call you?" maxLength={60} />
                  </div>
                  <div className="field" style={{ marginBottom: 8 }}>
                    <label className="check-row"><input type="checkbox" checked={form.visibility === "public_request"} onChange={(e) => set("visibility", e.target.checked ? "public_request" : "private")} /><span>I’m open to sharing this anonymously later <span className="muted" style={{ fontWeight: 400 }}>(we’ll ask first)</span></span></label>
                  </div>
                  <div className="field">
                    <label className="check-row"><input type="checkbox" checked={form.confirmReal} onChange={(e) => set("confirmReal", e.target.checked)} /><span>This really happened to me (not fiction/AI).</span></label>
                  </div>
                  {error && <div className="notice notice-error">{error}</div>}
                  <div className="form-actions">
                    <button className="btn btn-primary" type="submit" disabled={submitting}>{submitting ? "Sending safely..." : "Send your story"}</button>
                    <span className="small">Private by default.</span>
                  </div>
                </form>
              )}
            </div>

            <aside className="share-aside">
              <Tilt className="mini-card reveal d2" max={10} depth={20}>
                <h3>Need a start?</h3>
                <div className="pill-row" style={{ marginTop: 10 }}>
                  {PROMPTS.slice(0, 6).map((p) => <button key={p} type="button" className="pill" onClick={() => pickPrompt(p)}>{p}</button>)}
                </div>
              </Tilt>
              <Tilt className="mini-card reveal d3" max={10} depth={20}>
                <h3>Safe here</h3>
                <ul className="mini-list">
                  <li>Anonymous, no account.</li>
                  <li>Private key to come back.</li>
                  <li>Public only with your consent.</li>
                </ul>
              </Tilt>
            </aside>
          </div>
        </div>
      </section>

      <section className="section" id="cta">
        <div className="container cta-inner" style={{ textAlign: "center", maxWidth: 720 }}>
          <span className="cta-buddy doodle-buddy" aria-hidden="true"><Buddy mood="happy" size={92} /></span>
          <span className="cta-note doodle-note" aria-hidden="true"><Note size={46} /></span>
          <span className="cta-flower doodle-flower" aria-hidden="true"><Flower size={44} /></span>
          <span className="cta-sparkle doodle-sparkle" aria-hidden="true"><Sparkle size={28} /></span>
          <span className="cta-cloud doodle-cloud" aria-hidden="true"><Cloud size={46} /></span>
          <span className="cta-cloud-2 doodle-cloud" aria-hidden="true"><Cloud size={34} /></span>
          <span className="cta-heart doodle-heart" aria-hidden="true"><Heart size={22} /></span>
          <span className="cta-heart-2 doodle-heart" aria-hidden="true"><Heart size={18} /></span>
          <span className="cta-heart-3 doodle-heart" aria-hidden="true"><Heart size={16} /></span>
          <span className="eyebrow">Share what really happened</span>
          <h2 style={{ fontSize: "clamp(2rem, 4vw, 3rem)", marginBottom: 14 }}>No name. No account. Just your moment.</h2>
          <p className="muted" style={{ marginBottom: 24 }}>Write in your own words. If it’s selected, we’ll bring it to life on Instagram — and we’ll only post publicly with your permission.</p>
          <a className="btn btn-primary" href="#share">Share your story</a>
          <p className="small" style={{ marginTop: 18 }}>
            Follow for updates on{" "}
            <a href="https://www.instagram.com/scooos.perspective/" target="_blank" rel="noreferrer" style={{ textDecoration: "underline" }}>
              @scooos.perspective
            </a>
          </p>
        </div>
      </section>

    </>
  );
}
