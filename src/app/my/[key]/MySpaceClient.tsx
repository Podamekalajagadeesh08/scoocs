"use client";
import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import Link from "next/link";
import { emotionMeta, formatDate, statusLabel } from "@/lib/utils";

type Msg = { id: string; sender: string; content: string; createdAt: string };
type Sub = {
  publicId: string; title: string; emotion: string; description: string; nickname: string;
  visibility: string; status: string; createdAt: string;
  perspective: { content: string; createdAt: string } | null;
  consent: { status: string; publicText: string; caption: string; respondedAt: string | null } | null;
  messages: Msg[];
};

export default function MySpaceClient() {
  const params = useParams<{ key: string }>();
  const search = useSearchParams();
  const id = params.key;
  const accessKey = search.get("key") || "";

  const [sub, setSub] = useState<Sub | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reply, setReply] = useState("");
  const [busy, setBusy] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!accessKey) { setError("Missing private key. Use the private link you saved when you shared your story."); setLoading(false); return; }
    fetch(`/api/submissions/${id}?key=${encodeURIComponent(accessKey)}`)
      .then(async (r) => { const d = await r.json(); if (!r.ok) throw new Error(d.error || "Not found"); return d; })
      .then(setSub)
      .catch((e) => setError(e.message || "Could not load this space."))
      .finally(() => setLoading(false));
  }, [id, accessKey]);

  async function sendReply() {
    if (!reply.trim()) return;
    setBusy("reply"); setNotice("");
    try {
      const r = await fetch(`/api/submissions/${id}/messages?key=${encodeURIComponent(accessKey)}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ content: reply }) });
      const d = await r.json(); if (!r.ok) throw new Error(d.error || "Could not send");
      setSub((s) => s ? { ...s, messages: [...s.messages, d] } : s);
      setReply(""); setNotice("Reply sent.");
    } catch (e: unknown) { setNotice(e instanceof Error ? e.message : "Could not send reply."); }
    finally { setBusy(""); }
  }

  async function consentAction(action: "approve" | "decline" | "revoke") {
    setBusy(action); setNotice("");
    try {
      const r = await fetch(`/api/submissions/${id}/consent?key=${encodeURIComponent(accessKey)}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action }) });
      const d = await r.json(); if (!r.ok) throw new Error(d.error || "Could not update");
      setSub((s) => s ? { ...s, consent: s.consent ? { ...s.consent, status: d.status, respondedAt: d.respondedAt } : s.consent, status: action === "approve" ? "published" : s.status } : s);
      setNotice("Your choice was saved.");
    } catch (e: unknown) { setNotice(e instanceof Error ? e.message : "Could not update."); }
    finally { setBusy(""); }
  }

  async function remove() {
    if (!confirm("Delete this submission? This cannot be undone.")) return;
    setBusy("delete");
    const r = await fetch(`/api/submissions/${id}?key=${encodeURIComponent(accessKey)}`, { method: "DELETE" });
    if (r.ok) { setSub(null); setNotice("Deleted."); setError("This submission was deleted."); }
    else setNotice("Could not delete.");
    setBusy("");
  }

  return (
    <div className="form-wrap">
      <div className="container">
        <div className="page-hero">
          <span className="eyebrow">Your private space</span>
          <h1>Held safely, just for you</h1>
          <p>This page is private. Anyone with this link and key can view it — keep it safe.</p>
        </div>

        {loading && <p className="muted" style={{ marginTop: 24 }}>Loading…</p>}
        {error && <div className="notice notice-error" style={{ marginTop: 20 }}>{error}</div>}
        {notice && !error && <div className="notice notice-success" style={{ marginTop: 16 }}>{notice}</div>}

        {sub && (
          <div style={{ marginTop: 24, display: "grid", gap: 20 }}>
            <div className="card">
              <div style={{ display: "flex", justifyContent: "space-between", gap: 16, flexWrap: "wrap", alignItems: "flex-start" }}>
                <div>
                  <p className="story-meta" style={{ marginBottom: 6 }}>{emotionMeta(sub.emotion).label} {emotionMeta(sub.emotion).emoji}</p>
                  <h2 style={{ fontSize: "2rem", marginBottom: 6 }}>{sub.title || "Your feeling"}</h2>
                  <p className="small">ID: {sub.publicId} · {formatDate(sub.createdAt)} · {sub.visibility === "public_request" ? "Open to public (with permission)" : "Private"}</p>
                </div>
                <span className={`status ${sub.status}`}>{statusLabel(sub.status)}</span>
              </div>
              <div className="detail-box">
                <h4>What you shared</h4>
                <p>{sub.description}</p>
              </div>
              <div style={{ marginTop: 16, display: "flex", gap: 10, flexWrap: "wrap" }}>
                <button className="btn btn-danger btn-small" onClick={remove} disabled={busy === "delete"}>{busy === "delete" ? "Deleting..." : "Delete this story"}</button>
                <Link className="btn btn-secondary btn-small" href="/share">Share another</Link>
              </div>
            </div>

            <div className="card">
              <h3>A perspective for you</h3>
              {sub.perspective ? (
                <div className="detail-box" style={{ marginTop: 10 }}>
                  <p style={{ color: "var(--ink)" }}>{sub.perspective.content}</p>
                  <p className="small" style={{ marginTop: 10 }}>{formatDate(sub.perspective.createdAt)}</p>
                </div>
              ) : (
                <p className="muted" style={{ marginTop: 8 }}>No perspective yet. When one is ready, it will appear here gently.</p>
              )}
            </div>

            {sub.consent && (
              <div className="card">
                <h3>Publication permission</h3>
                <p className="muted" style={{ marginTop: 6 }}>We’d like to share a version of this story publicly. Nothing happens without your clear choice.</p>
                <div className="detail-box">
                  <h4>Proposed public version</h4>
                  <p>{sub.consent.publicText}</p>
                  <p className="small" style={{ marginTop: 10 }}>Status: <strong style={{ color: "var(--ink)" }}>{sub.consent.status}</strong></p>
                </div>
                <div style={{ marginTop: 14, display: "flex", gap: 10, flexWrap: "wrap" }}>
                  <button className="btn btn-primary btn-small" onClick={() => consentAction("approve")} disabled={!!busy}>Approve</button>
                  <button className="btn btn-secondary btn-small" onClick={() => consentAction("decline")} disabled={!!busy}>Decline</button>
                  <button className="btn btn-danger btn-small" onClick={() => consentAction("revoke")} disabled={!!busy}>Revoke</button>
                </div>
              </div>
            )}

            <div className="card">
              <h3>Replies</h3>
              <p className="muted" style={{ marginTop: 4, marginBottom: 14 }}>A quiet thread between you and scooos.perspective.</p>
              <div style={{ display: "grid", gap: 10 }}>
                {sub.messages.length === 0 && <p className="small">No replies yet.</p>}
                {sub.messages.map((m) => (
                  <div key={m.id} className={`msg ${m.sender === "admin" ? "admin" : ""}`}>
                    <div className="meta"><strong>{m.sender === "admin" ? "scooos.perspective" : "You"}</strong> · {formatDate(m.createdAt)}</div>
                    <div style={{ whiteSpace: "pre-wrap" }}>{m.content}</div>
                  </div>
                ))}
              </div>
              <div className="field" style={{ marginTop: 16, marginBottom: 0 }}>
                <label htmlFor="reply">Write a reply</label>
                <textarea id="reply" className="textarea" style={{ minHeight: 120 }} value={reply} onChange={(e) => setReply(e.target.value)} placeholder="Say anything you need to..." maxLength={3000} />
              </div>
              <div className="form-actions" style={{ marginTop: 12 }}>
                <button className="btn btn-secondary btn-small" onClick={sendReply} disabled={busy === "reply" || !reply.trim()}>{busy === "reply" ? "Sending..." : "Send reply"}</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
