type Mood = "happy" | "calm" | "love" | "sad" | "angry" | "scared";

export function Buddy({ mood = "happy", className = "", size = 120 }: { mood?: Mood; className?: string; size?: number }) {
  const mouths: Record<Mood, string> = {
    happy: "M45 68 Q60 82 75 68",
    calm: "M48 72 Q60 78 72 72",
    love: "M45 69 Q60 86 75 69",
    sad: "M47 79 Q60 67 73 79",
    angry: "M47 78 Q60 70 73 78",
    scared: "M53 74 Q60 69 67 74",
  };
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 120 120" aria-hidden="true">
      <path d="M60 8c24 0 44 15 49 37 4 22-9 45-31 55-20 10-45 9-58-8C7 72 12 47 26 31 38 17 48 8 60 8Z" fill="#F6E6D7" stroke="#8C6C56" strokeWidth="2.4" />
      <path d="M43 19c3-9 10-13 17-8M55 11c5-7 13-7 17-1" stroke="#8C6C56" strokeWidth="2.4" strokeLinecap="round" />
      {mood === "love" ? (
        <>
          <path d="M44 54c-4-3-6-6-4-9 2-3 5-1 7 2 2-3 5-5 7-2 3 3 0 7-4 9l-3 3-3-3Z" fill="#D9817B" stroke="#8C6C56" strokeWidth="1.2" />
          <path d="M76 54c-4-3-6-6-4-9 2-3 5-1 7 2 2-3 5-5 7-2 3 3 0 7-4 9l-3 3-3-3Z" fill="#D9817B" stroke="#8C6C56" strokeWidth="1.2" />
        </>
      ) : mood === "calm" ? (
        <><path d="M37 56q7-8 14 0M69 56q7-8 14 0" stroke="#3F342E" strokeWidth="2.4" strokeLinecap="round" fill="none" /></>
      ) : (
        <>
          <ellipse cx="44" cy="56" rx={mood === "scared" ? 5 : 3.8} ry={mood === "scared" ? 7 : 5} fill="#3F342E" />
          <ellipse cx="76" cy="56" rx={mood === "scared" ? 5 : 3.8} ry={mood === "scared" ? 7 : 5} fill="#3F342E" />
          {mood === "scared" && <><circle cx="46" cy="53" r="1.5" fill="#FFF9F1" /><circle cx="78" cy="53" r="1.5" fill="#FFF9F1" /></>}
        </>
      )}
      <ellipse cx="33" cy="67" rx="6" ry="3.5" fill="#E8B6A8" opacity="0.75" />
      <ellipse cx="87" cy="67" rx="6" ry="3.5" fill="#E8B6A8" opacity="0.75" />
      {mood === "sad" && <path d="M44 61c-4 6-4 11 0 13 4-2 4-7 0-13Z" fill="#A9C7D8" stroke="#8C6C56" strokeWidth="1" />}
      {mood === "angry" && <path d="M36 46l14 5M84 46l-14 5" stroke="#8C6C56" strokeWidth="2.4" strokeLinecap="round" />}
      {mood === "sad" && <path d="M36 46q8-6 14 1M70 47q6-7 14-1" stroke="#8C6C56" strokeWidth="2" strokeLinecap="round" fill="none" />}
      {mood === "scared" && <path d="M36 43q8-6 14 0M70 43q6-6 14 0" stroke="#8C6C56" strokeWidth="2" strokeLinecap="round" fill="none" />}
      <path d={mouths[mood]} stroke="#3F342E" strokeWidth="2.4" strokeLinecap="round" fill="none" />
    </svg>
  );
}

export function Sparkle({ className = "", size = 28 }: { className?: string; size?: number }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <path d="M24 3l5 15 16 5-16 5-5 16-5-16-16-5 16-5 5-15Z" fill="#E7CFAF" stroke="#B89A72" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

export function Heart({ className = "", size = 28 }: { className?: string; size?: number }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <path d="M32 55C18 45 8 36 8 24c0-9 7-15 15-15 5 0 9 2 12 6 3-4 7-6 12-6 8 0 15 6 15 15 0 12-10 21-24 31Z" fill="#E8B6A8" stroke="#8C6C56" strokeWidth="2.2" />
    </svg>
  );
}

export function Leaf({ className = "", size = 44 }: { className?: string; size?: number }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <path d="M10 50C18 24 36 12 56 10c-2 20-14 38-40 46 0 0-2-2-6-6Z" fill="#CBD9C9" stroke="#7E9481" strokeWidth="2" />
      <path d="M18 44c10-10 20-18 32-26" stroke="#7E9481" strokeWidth="2" strokeLinecap="round" fill="none" />
    </svg>
  );
}
