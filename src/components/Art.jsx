import { useId } from "react";
import { artFor } from "../lib/art.js";

/** Generated artwork for a transfer (replaces the old Giphy GIFs). */
export default function Art({ seed, className = "" }) {
  const art = artFor(seed);
  const id = useId().replace(/:/g, "");
  return (
    <svg className={className} viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id={`g${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={art.from} />
          <stop offset="1" stopColor={art.to} />
        </linearGradient>
        <filter id={`b${id}`}>
          <feGaussianBlur stdDeviation="6" />
        </filter>
      </defs>
      <rect width="100" height="100" fill={`url(#g${id})`} />
      <g filter={`url(#b${id})`}>
        {art.circles.map((c, i) => (
          <circle key={i} cx={c.cx} cy={c.cy} r={c.r} fill={`hsl(${c.hue} 90% 70%)`} opacity={c.opacity} />
        ))}
      </g>
    </svg>
  );
}
