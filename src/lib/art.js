// Generates a unique, colourful artwork for each transfer from its keyword and addresses.
// Replaces the old Giphy integration: no API key, no external requests, always works.

/** 32-bit FNV-1a hash. */
export function hash(text) {
  let h = 0x811c9dc5;
  for (const ch of String(text)) {
    h ^= ch.codePointAt(0);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

/** Small deterministic PRNG (mulberry32) seeded from the hash. */
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Describe an abstract artwork: a two-colour gradient plus a few soft circles.
 * The same input always produces the same art.
 */
export function artFor(seedText) {
  const random = rng(hash(seedText || "etherflow"));
  const hue = Math.floor(random() * 360);
  const hue2 = (hue + 40 + Math.floor(random() * 120)) % 360;
  const circles = Array.from({ length: 4 }, () => ({
    cx: Math.round(random() * 100),
    cy: Math.round(random() * 100),
    r: Math.round(18 + random() * 34),
    hue: (hue + Math.floor(random() * 180)) % 360,
    opacity: Number((0.25 + random() * 0.35).toFixed(2)),
  }));
  return {
    from: `hsl(${hue} 85% 62%)`,
    to: `hsl(${hue2} 80% 52%)`,
    circles,
  };
}
