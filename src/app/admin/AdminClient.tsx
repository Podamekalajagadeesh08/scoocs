"use client";
import { useCallback, useEffect, useState } from "react";
import { emotionMeta, formatDate, statusLabel } from "@/lib/utils";

type Item = { publicId: string; title: string; emotion: string; description: string; nickname: string; instagram: string; visibility: string; status: string; createdAt: string; messageCount: number; hasPerspective: boolean; consentStatus: string | null };
type Msg = { id: string; sender: string; content: string; createdAt: string };
type Detail = Item & { messages: Msg[]; perspective: { content: string } | null; consent: { publicText: string; caption: string; status: string } | null };

export default function AdminClient() {
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [password, setPassword] = useState("");
  const [items, setItems] = useState<Item[]>([]);
  const [selected, setSelected] = useState<Detail | null>(null);
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");
  const [perspective, setPerspective] = useState("");
  const [story, setStory] = useState("");
  const [caption, setCaption] = useState("");
  const [reply, setReply] = useState("");

  const load = useCallback(async () => {
    const r = await fetch("/api/admin/submissions");
    if (r.status === 401) { setAuthed(false); return; }
    const data = await r.json(); setItems(data); setAuthed(true);
  }, []);

  useEffect(() => { load(); }, [load]);

  async function login(e: React.FormEvent) {
    e.preventDefault(); setErr("");
    const r = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }) });
    if (!r.ok) { setErr("Wrong password."); return; }
    setPassword(""); setAuthed(true); load();
  }
  async function logout() { await fetch("/api/admin/login", { method: "DELETE" }); setAuthed(false); setSelected(null); setItems([]); }

  async function open(id: string) {
    setMsg(""); setErr("");
    const r = await fetch(`/api/admin/submissions/${id}`);
    if (!r.ok) return;
    const d: Detail = await r.json();
    setSelected(d); setPerspective(d.perspective?.content || ""); setStory(d.consent?.publicText || ""); setCaption(d.consent?.caption || ""); setReply("");
  }

  async function savePerspective() {
    if (!selected) return; setErr(""); setMsg("");
    const r = await fetch(`/api/admin/submissions/${selected.publicId}/perspective`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ content: perspective }) });
    const d = await r.json(); if (!r.ok) return setErr(d.error || "Could not save.");
    setMsg("Perspective saved and sent to the user’s private space."); open(selected.publicId); load();
  }
  async function sendReply() {
    if (!selected || !reply.trim()) return; setErr(""); setMsg("");
    const r = await fetch(`/api/admin/submissions/${selected.publicId}/messages`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ content: reply }) });
    const d = await r.json(); if (!r.ok) return setErr(d.error || "Could not send.");
    setSelected((s) => s ? { ...s, messages: [...s.messages, d] } : s); setReply(""); setMsg("Reply sent.");
  }
  async function requestConsent() {
    if (!selected) return; setErr(""); setMsg("");
    const r = await fetch(`/api/admin/submissions/${selected.publicId}/consent`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ publicText: story, caption }) });
    const d = await r.json(); if (!r.ok) return setErr(d.error || "Could not request consent.");
    setMsg("Consent requested. The user must approve in their private space."); open(selected.publicId); load();
  }
  async function setStatus(status: string) {
    if (!selected) return;
    await fetch(`/api/admin/submissions/${selected.publicId}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
    open(selected.publicId); load();
  }

  if (authed === null) return <div className="form-wrap"><div className="container"><p className="muted">Loading…</p></div></div>;

  if (!authed) {
    return (
      <div className="form-wrap">
        <div className="narrow">
          <div className="form-card" style={{ maxWidth: 520, margin: "0 auto" }}>
            <span className="eyebrow">Admin</span>
            <h1 style={{ fontSize: "2.4rem" }}>Sign in</h1>
            <p className="muted" style={{ marginBottom: 20 }}>Private inbox for scooos.perspective.</p>
            <form onSubmit={login}>
              <div className="field">
                <label htmlFor="pw">Password</label>
                <input id="pw" className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
              </div>
              {err && <div className="notice notice-error">{err}</div>}
              <div className="form-actions"><button className="btn btn-primary" type="submit">Sign in</button></div>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="form-wrap">
      <div className="container">
        <div style={{ display: "flex", justifyContent: "space-between", gap: 16, alignItems: "flex-start", flexWrap: "wrap", marginBottom: 24 }}>
          <div>
            <span className="eyebrow">Admin inbox</span>
            <h1 style={{ fontSize: "clamp(2rem,5vw,3.2rem)", marginBottom: 6 }}>Perspectives inbox</h1>
            <p className="muted">Read submissions, reply privately, and request consent before anything goes public.</p>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <button className="btn btn-secondary btn-small" onClick={load}>Refresh</button>
            <button className="btn btn-ghost btn-small" onClick={logout}>Log out</button>
          </div>
        </div>

        {msg && <div className="notice notice-success" style={{ marginBottom: 14 }}>{msg}</div>}
        {err && <div className="notice notice-error" style={{ marginBottom: 14 }}>{err}</div>}

        <div className="admin-layout">
          <div>
            <p className="label">Submissions ({items.length})</p>
            <div className="admin-list">
              {items.length === 0 && <div className="empty">No submissions yet.</div>}
              {items.map((s) => (
                <button key={s.publicId} className={`admin-item ${selected?.publicId === s.publicId ? "active" : ""}`} onClick={() => open(s.publicId)}>
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "flex-start" }}>
                    <strong style={{ fontSize: "0.92rem" }}>{s.title || s.nickname || "Untitled feeling"}</strong>
                    <span className={`status ${s.status}`}>{statusLabel(s.status)}</span>
                  </div>
                  <div className="meta"><span>{emotionMeta(s.emotion).label}</span><span>·</span><span>{s.visibility === "public_request" ? "Public request" : "Private"}</span><span>·</span><span>{formatDate(s.createdAt)}</span></div>
                  <p className="small" style={{ margin: "8px 0 0", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{s.description}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="admin-panel">
            {!selected ? <div className="empty">Select a submission to read it.</div> : (
              <>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 16, flexWrap: "wrap", alignItems: "flex-start" }}>
                  <div>
                    <p className="story-meta" style={{ marginBottom: 6 }}>{emotionMeta(selected.emotion).label} {emotionMeta(selected.emotion).emoji}</p>
                    <h2 style={{ fontSize: "2rem", marginBottom: 4 }}>{selected.title || "Untitled feeling"}</h2>
                    <p className="small">ID: {selected.publicId} · {formatDate(selected.createdAt)} · {selected.visibility === "public_request" ? "Open to public" : "Private"}</p>
                  </div>
                  <span className={`status ${selected.status}`}>{statusLabel(selected.status)}</span>
                </div>

                <div className="kv" style={{ marginTop: 18 }}><span className="label">Shared by</span><p>{selected.nickname || "Anonymous"}{selected.instagram ? ` · ${selected.instagram}` : ""}</p></div>
                {selected.visibility === "public_request" && <div className="notice notice-warm">This person is open to a public story (approval still required).</div>}
                <div className="kv"><span className="label">Their words</span><p style={{ color: "var(--ink)" }}>{selected.description}</p></div>

                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
                  {(["received","in_review","replied","published"] as const).map((s) => (
                    <button key={s} className={`btn btn-small ${selected.status===s?"btn-primary":"btn-secondary"}`} onClick={() => setStatus(s)}>{statusLabel(s)}</button>
                  ))}
                </div>

                <div className="divider" />
                <div className="field">
                  <label>Private perspective (shown in their private space)</label>
                  <textarea className="textarea" value={perspective} onChange={(e) => setPerspective(e.target.value)} placeholder="Write a thoughtful, human response..." />
                </div>
                <button className="btn btn-primary btn-small" onClick={savePerspective}>Save perspective</button>

                <div className="divider" />
                <h3 style={{ marginBottom: 10 }}>Replies</h3>
                <div style={{ display: "grid", gap: 10, marginBottom: 12 }}>
                  {selected.messages.length === 0 && <p className="small">No replies yet.</p>}
                  {selected.messages.map((m) => (
                    <div key={m.id} className={`msg ${m.sender === "admin" ? "admin" : ""}`}>
                      <div className="meta"><strong>{m.sender === "admin" ? "You (admin)" : "User"}</strong> · {formatDate(m.createdAt)}</div>
                      <div style={{ whiteSpace: "pre-wrap" }}>{m.content}</div>
                    </div>
                  ))}
                </div>
                <div className="field">
                  <label>Reply to this person</label>
                  <textarea className="textarea" style={{ minHeight: 120 }} value={reply} onChange={(e) => setReply(e.target.value)} placeholder="Write a gentle reply..." />
                </div>
                <button className="btn btn-secondary btn-small" onClick={sendReply}>Send reply</button>

                <div className="divider" />
                <h3 style={{ marginBottom: 10 }}>Public story request (consent)</h3>
                <div className="field">
                  <label>Public version (anonymous, no identifying details)</label>
                  <textarea className="textarea" value={story} onChange={(e) => setStory(e.target.value)} placeholder="Rewrite the essence of their story for public sharing..." />
                </div>
                <div className="field">
                  <label>Caption <span className="muted" style={{ fontWeight: 400 }}>(optional)</span></label>
                  <input className="input" value={caption} onChange={(e) => setCaption(e.target.value)} placeholder="Instagram caption" />
                </div>
                <button className="btn btn-secondary btn-small" onClick={requestConsent}>Request publication permission</button>
                {selected.consent && <p className="small" style={{ marginTop: 10 }}>Consent status: <strong style={{ color: "var(--ink)" }}>{selected.consent.status}</strong></p>}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
