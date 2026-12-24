"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Buddy } from "@/components/Doodles";

type Mood = "happy" | "calm" | "love" | "sad" | "angry" | "scared";

type Props = {
  mood?: Mood;
  publicId: string;
  accessKey: string;
  description?: string;
  onShareAnother?: () => void;
};

export default function StoryThankYou({ mood = "happy", publicId, accessKey, description, onShareAnother }: Props) {
  const [copied, setCopied] = useState("");
  const [origin, setOrigin] = useState("");

  useEffect(() => { setOrigin(window.location.origin); }, []);

  const privateLink = `${origin}/my/${publicId}?key=${encodeURIComponent(accessKey)}`;

  async function copy(text: string, label: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(label);
      setTimeout(() => setCopied(""), 1800);
    } catch { /* ignore */ }
  }

  return (
    <div className="thank-you">
      <div className="doodle-float" aria-hidden="true"><Buddy mood={mood} size={104} /></div>
      <span className="eyebrow">Thank you</span>
      <h2 className="thank-title">Your story reached us safely</h2>
      <p className="muted" style={{ maxWidth: 520, margin: "0 auto" }}>
        It’s saved privately and read with care. Nothing is shared without your permission.
      </p>

      <div className="notice notice-success" style={{ maxWidth: 520, margin: "16px auto 0" }}>
        Thank you for trusting us with this moment. Take a breath — you did something brave.
      </div>

      <div className="key-box">
        <p style={{ margin: 0, fontWeight: 700, color: "var(--ink)" }}>Save your private access</p>
        <p className="small" style={{ margin: "6px 0 0" }}>
          This link and key are the only way to view replies or manage this story. Save them somewhere safe — we can’t recover them.
        </p>
        <code className="key-value">{privateLink}</code>
        <code className="key-value">{accessKey}</code>
        <div style={{ display: "flex", gap: 10, marginTop: 12, flexWrap: "wrap" }}>
          <button className="btn btn-secondary btn-small" type="button" onClick={() => copy(privateLink, "link")}>
            {copied === "link" ? "Copied!" : "Copy private link"}
          </button>
          <button className="btn btn-secondary btn-small" type="button" onClick={() => copy(accessKey, "key")}>
            {copied === "key" ? "Copied!" : "Copy key"}
          </button>
        </div>
      </div>

      {description && (
        <div className="detail-box" style={{ textAlign: "left" }}>
          <h4>What you shared</h4>
          <p>{description}</p>
          <p className="small" style={{ marginTop: 12 }}>ID: {publicId}</p>
        </div>
      )}

      <div style={{ marginTop: 24, display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
        <Link className="btn btn-primary" href={privateLink}>Open your private space</Link>
        {onShareAnother && (
          <button type="button" className="btn btn-secondary" onClick={onShareAnother}>Share another moment</button>
        )}
      </div>

      <p className="small muted" style={{ marginTop: 20 }}>
        Follow for updates on{" "}
        <a href="https://www.instagram.com/scooos.perspective/" target="_blank" rel="noreferrer">
          @scooos.perspective
        </a>
      </p>
    </div>
  );
}
