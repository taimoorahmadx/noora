type MotifKind =
  | 'crescent'
  | 'sprig'
  | 'lantern'
  | 'star'
  | 'lotus'
  | 'tasbih'
  | 'arch'
  | 'heart'
  | 'dates'
  | 'quran'
  | 'dome'
  | 'tea'
  | 'rosette'
  | 'dot';

interface PlacedMotif {
  id: number;
  kind: MotifKind;
  x: number; // percent (0-100)
  y: number; // percent (0-100)
  rotate: number;
  scale: number;
  opacity: number;
}

const KINDS: MotifKind[] = [
  'crescent',
  'sprig',
  'lantern',
  'lotus',
  'dates',
  'tasbih',
  'arch',
  'rosette',
  'star',
  'quran',
  'heart',
  'dome',
  'tea',
  'dot',
  'crescent',
  'sprig',
  'star',
  'dot',
];

function mulberry32(seed: number) {
  let a = seed;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Deterministic static jittered 7x13 grid — lush, balanced & calm like WhatsApp wallpaper
const STATIC_MOTIFS: PlacedMotif[] = (() => {
  const rand = mulberry32(144809);
  const cols = 7;
  const rows = 13;
  const cellW = 100 / cols;
  const cellH = 100 / rows;
  const list: PlacedMotif[] = [];

  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const idx = r * cols + c;
      const kind = KINDS[(idx + r * 5) % KINDS.length];
      const jitterX = (rand() - 0.5) * cellW * 0.55;
      const jitterY = (rand() - 0.5) * cellH * 0.55;
      const x = Math.min(96.5, Math.max(3.5, (c + 0.5) * cellW + jitterX));
      const y = Math.min(96.5, Math.max(3, (r + 0.5) * cellH + jitterY));

      const upright =
        kind === 'lantern' ||
        kind === 'arch' ||
        kind === 'tasbih' ||
        kind === 'lotus' ||
        kind === 'quran' ||
        kind === 'dome' ||
        kind === 'tea';

      list.push({
        id: idx,
        kind,
        x,
        y,
        rotate: upright ? (rand() - 0.5) * 18 : (rand() - 0.5) * 65,
        scale: kind === 'dot' ? 0.85 + rand() * 0.75 : 0.86 + rand() * 0.34,
        opacity: kind === 'dot' ? 0.22 + rand() * 0.12 : 0.19 + rand() * 0.1,
      });
    }
  }

  return list;
})();

function renderMotif(m: PlacedMotif) {
  switch (m.kind) {
    case 'crescent':
      return (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path
            d="M14 2.5 A9.5 9.5 0 1 0 20.5 16.5 A7.4 7.4 0 1 1 14 2.5 Z"
            fill="var(--amber)"
            fillOpacity="0.28"
            stroke="var(--amber)"
            strokeWidth="1"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'sprig':
      return (
        <svg width="24" height="30" viewBox="0 0 18 28" fill="none">
          <path d="M7 26 C6.5 18 8.5 10 12 3" stroke="var(--primary)" strokeWidth="0.95" strokeLinecap="round" />
          <path d="M7.3 20 C3.4 19.4 2 17 2.4 14.6 C4.8 14.9 6.8 16.9 7.3 20 Z" fill="var(--primary)" fillOpacity="0.18" stroke="var(--primary)" strokeWidth="0.85" strokeLinejoin="round" />
          <path d="M7.8 18 C11.4 17.5 13.4 15.2 13.2 12.8 C10.6 13 8.5 15 7.8 18 Z" fill="var(--primary)" fillOpacity="0.18" stroke="var(--primary)" strokeWidth="0.85" strokeLinejoin="round" />
          <path d="M8.6 13 C5.2 12.4 4.1 10.2 4.7 8 C7 8.6 8.2 10.4 8.6 13 Z" fill="var(--primary)" fillOpacity="0.18" stroke="var(--primary)" strokeWidth="0.85" strokeLinejoin="round" />
          <path d="M9.6 11 C12.8 10.2 14.3 8.2 13.9 6 C11.6 6.6 10 8.5 9.6 11 Z" fill="var(--primary)" fillOpacity="0.18" stroke="var(--primary)" strokeWidth="0.85" strokeLinejoin="round" />
        </svg>
      );
    case 'lantern':
      return (
        <svg width="22" height="26" viewBox="0 0 20 26" fill="none">
          <circle cx="10" cy="2.6" r="1.5" stroke="var(--primary)" strokeWidth="0.95" />
          <path d="M5.5 9.2 C5.5 6.4 7.5 4.5 10 4.5 C12.5 4.5 14.5 6.4 14.5 9.2 Z" stroke="var(--primary)" strokeWidth="0.95" strokeLinejoin="round" />
          <path d="M4.2 9.2 H15.8" stroke="var(--primary)" strokeWidth="0.95" strokeLinecap="round" />
          <path d="M5.5 9.2 L4.5 20 C4.4 21.2 5.3 22.2 6.5 22.2 H13.5 C14.7 22.2 15.6 21.2 15.5 20 L14.5 9.2" stroke="var(--primary)" strokeWidth="0.95" strokeLinejoin="round" />
          <path d="M6.4 22.2 L7.2 24 H12.8 L13.6 22.2" stroke="var(--primary)" strokeWidth="0.95" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M10 12.6 L11.4 15.6 L10 18.6 L8.6 15.6 Z" fill="var(--amber)" fillOpacity="0.45" stroke="var(--amber)" strokeWidth="0.7" />
        </svg>
      );
    case 'lotus':
      return (
        <svg width="24" height="20" viewBox="0 0 26 20" fill="none">
          <path d="M13 3 C10.4 7.2 10.4 11.4 13 15.5 C15.6 11.4 15.6 7.2 13 3 Z" fill="var(--amber)" fillOpacity="0.22" stroke="var(--amber)" strokeWidth="0.9" strokeLinejoin="round" />
          <path d="M13 15.5 C9.2 13.8 7 10.5 7.2 6.5 C10 7.4 11.8 10.5 13 15.5 Z" fill="var(--amber)" fillOpacity="0.16" stroke="var(--amber)" strokeWidth="0.85" strokeLinejoin="round" />
          <path d="M13 15.5 C16.8 13.8 19 10.5 18.8 6.5 C16 7.4 14.2 10.5 13 15.5 Z" fill="var(--amber)" fillOpacity="0.16" stroke="var(--amber)" strokeWidth="0.85" strokeLinejoin="round" />
          <path d="M13 16 C7.8 16.2 4 13.6 3.5 10 C6.8 10.2 9.8 12.2 13 16 Z" stroke="var(--primary)" strokeWidth="0.85" strokeLinejoin="round" />
          <path d="M13 16 C18.2 16.2 22 13.6 22.5 10 C19.2 10.2 16.2 12.2 13 16 Z" stroke="var(--primary)" strokeWidth="0.85" strokeLinejoin="round" />
        </svg>
      );
    case 'tasbih':
      return (
        <svg width="22" height="26" viewBox="0 0 22 26" fill="none">
          <circle cx="11" cy="4.2" r="1.4" stroke="var(--amber)" strokeWidth="0.9" />
          <circle cx="7.2" cy="5.4" r="1.35" stroke="var(--amber)" strokeWidth="0.85" />
          <circle cx="14.8" cy="5.4" r="1.35" stroke="var(--amber)" strokeWidth="0.85" />
          <circle cx="5.2" cy="8.8" r="1.35" stroke="var(--primary)" strokeWidth="0.85" />
          <circle cx="16.8" cy="8.8" r="1.35" stroke="var(--primary)" strokeWidth="0.85" />
          <circle cx="6.2" cy="12.6" r="1.35" stroke="var(--primary)" strokeWidth="0.85" />
          <circle cx="15.8" cy="12.6" r="1.35" stroke="var(--primary)" strokeWidth="0.85" />
          <circle cx="8.6" cy="15.5" r="1.35" stroke="var(--amber)" strokeWidth="0.85" />
          <circle cx="13.4" cy="15.5" r="1.35" stroke="var(--amber)" strokeWidth="0.85" />
          <rect x="9.9" y="17.2" width="2.2" height="3.2" rx="1" fill="var(--amber)" fillOpacity="0.45" stroke="var(--amber)" strokeWidth="0.7" />
          <path d="M11 20.4 L9.2 24 M11 20.4 V24.4 M11 20.4 L12.8 24" stroke="var(--amber)" strokeWidth="0.8" strokeLinecap="round" />
        </svg>
      );
    case 'arch':
      return (
        <svg width="20" height="24" viewBox="0 0 20 24" fill="none">
          <path d="M3.5 21.5 V11.5 C3.5 8 6.5 6 10 3.5 C13.5 6 16.5 8 16.5 11.5 V21.5 H3.5 Z" stroke="var(--primary)" strokeWidth="0.95" strokeLinejoin="round" />
          <circle cx="10" cy="12.5" r="1.4" fill="var(--amber)" fillOpacity="0.55" />
        </svg>
      );
    case 'dates':
      return (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path d="M12 3 C11.5 7 9.5 10 7.5 12" stroke="var(--primary)" strokeWidth="0.9" strokeLinecap="round" />
          <path d="M12 3 C12.5 7.5 14.5 10.5 16.5 12.5" stroke="var(--primary)" strokeWidth="0.9" strokeLinecap="round" />
          <path d="M12 3 V11" stroke="var(--primary)" strokeWidth="0.9" strokeLinecap="round" />
          <ellipse cx="6.8" cy="14.5" rx="2.3" ry="3.4" transform="rotate(-16 6.8 14.5)" fill="var(--amber)" fillOpacity="0.28" stroke="var(--amber)" strokeWidth="0.85" />
          <ellipse cx="12" cy="15.2" rx="2.3" ry="3.5" fill="var(--amber)" fillOpacity="0.28" stroke="var(--amber)" strokeWidth="0.85" />
          <ellipse cx="17.2" cy="14.5" rx="2.3" ry="3.4" transform="rotate(16 17.2 14.5)" fill="var(--amber)" fillOpacity="0.28" stroke="var(--amber)" strokeWidth="0.85" />
        </svg>
      );
    case 'quran':
      return (
        <svg width="26" height="22" viewBox="0 0 28 22" fill="none">
          {/* Open book on rehal stand */}
          <path d="M14 11 C10.5 8.5 7 8 3 9.5 L4.5 15 C8.2 13.8 11.2 14.2 14 16 C16.8 14.2 19.8 13.8 23.5 15 L25 9.5 C21 8 17.5 8.5 14 11 Z" fill="var(--primary)" fillOpacity="0.14" stroke="var(--primary)" strokeWidth="0.9" strokeLinejoin="round" />
          <path d="M14 11 V16" stroke="var(--primary)" strokeWidth="0.85" />
          <path d="M8.5 16.5 L14 20 L19.5 16.5" stroke="var(--amber)" strokeWidth="0.95" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M10.5 18.8 L14 16.5 L17.5 18.8" stroke="var(--amber)" strokeWidth="0.85" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'dome':
      return (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path d="M12 2.2 V4.5" stroke="var(--amber)" strokeWidth="0.9" strokeLinecap="round" />
          <path d="M12 2 A2 2 0 1 0 13.4 5.4 A1.5 1.5 0 1 1 12 2 Z" fill="var(--amber)" fillOpacity="0.5" />
          <path d="M4.5 15.5 C4.5 10.2 8 7.6 12 5.2 C16 7.6 19.5 10.2 19.5 15.5 Z" fill="var(--primary)" fillOpacity="0.14" stroke="var(--primary)" strokeWidth="0.9" strokeLinejoin="round" />
          <path d="M3 15.5 H21 M5 15.5 V20.5 H19 V15.5" stroke="var(--primary)" strokeWidth="0.9" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M10.2 20.5 V18 C10.2 17 11 16.4 12 16.4 C13 16.4 13.8 17 13.8 18 V20.5" stroke="var(--amber)" strokeWidth="0.85" />
        </svg>
      );
    case 'tea':
      return (
        <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
          <path d="M7.5 6.5 C7 5 8 4 7.5 2.5" stroke="var(--amber)" strokeWidth="0.85" strokeLinecap="round" />
          <path d="M11 6 C10.5 4.5 11.5 3.5 11 2" stroke="var(--amber)" strokeWidth="0.85" strokeLinecap="round" />
          <path d="M5 9 H15.5 V13.5 C15.5 16.5 13.2 18.2 10.25 18.2 C7.3 18.2 5 16.5 5 13.5 Z" fill="var(--amber)" fillOpacity="0.16" stroke="var(--primary)" strokeWidth="0.9" strokeLinejoin="round" />
          <path d="M15.5 10.2 H17.2 C18.5 10.2 19.2 11 19.2 12.2 C19.2 13.4 18.4 14.2 17.2 14.2 H15.5" stroke="var(--primary)" strokeWidth="0.9" strokeLinecap="round" />
          <path d="M3.5 19.5 H17" stroke="var(--primary)" strokeWidth="0.9" strokeLinecap="round" />
        </svg>
      );
    case 'rosette':
      return (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
          <rect x="6.5" y="6.5" width="11" height="11" rx="1" stroke="var(--primary)" strokeWidth="0.85" />
          <rect x="6.5" y="6.5" width="11" height="11" rx="1" transform="rotate(45 12 12)" stroke="var(--amber)" strokeWidth="0.85" />
          <circle cx="12" cy="12" r="2.2" fill="var(--amber)" fillOpacity="0.35" />
        </svg>
      );
    case 'heart':
      return (
        <svg width="16" height="15" viewBox="0 0 16 15" fill="none">
          <path d="M8 13.2 C8 13.2 2 9.4 2 5.2 C2 3.3 3.4 2 5.1 2 C6.3 2 7.4 2.7 8 3.7 C8.6 2.7 9.7 2 10.9 2 C12.6 2 14 3.3 14 5.2 C14 9.4 8 13.2 8 13.2 Z" fill="var(--amber)" fillOpacity="0.2" stroke="var(--amber)" strokeWidth="0.9" strokeLinejoin="round" />
        </svg>
      );
    case 'star':
      return (
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
          <path d="M7 1 L8.4 5.6 L13 7 L8.4 8.4 L7 13 L5.6 8.4 L1 7 L5.6 5.6 Z" fill="var(--amber)" fillOpacity="0.32" stroke="var(--amber)" strokeWidth="0.8" strokeLinejoin="round" />
        </svg>
      );
    case 'dot':
      return (
        <svg width="6" height="6" viewBox="0 0 6 6" fill="none">
          <circle cx="3" cy="3" r="1.8" fill="var(--amber)" />
        </svg>
      );
  }
}

export function BackgroundMotifs() {
  return (
    <div
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        overflow: 'hidden',
        zIndex: 0,
        WebkitMaskImage:
          'linear-gradient(to bottom, transparent 0%, transparent 10%, rgba(0,0,0,0.4) 15%, #000 22%, #000 80%, rgba(0,0,0,0.35) 89%, transparent 94%)',
        maskImage:
          'linear-gradient(to bottom, transparent 0%, transparent 10%, rgba(0,0,0,0.4) 15%, #000 22%, #000 80%, rgba(0,0,0,0.35) 89%, transparent 94%)',
      }}
    >
      {STATIC_MOTIFS.map((m) => (
        <div
          key={m.id}
          style={{
            position: 'absolute',
            left: `${m.x}%`,
            top: `${m.y}%`,
            transform: `translate(-50%, -50%) rotate(${m.rotate}deg) scale(${m.scale})`,
            opacity: m.opacity,
          }}
        >
          {renderMotif(m)}
        </div>
      ))}
    </div>
  );
}
