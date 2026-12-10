/** Original flat "星芽" study buddy drawn with inline SVG (bundled, no remote assets). */
export function Mascot({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={className} role="img" aria-label="学习伙伴小芽">
      <path d="M60 14 C52 2 40 6 44 18 C50 16 56 16 60 22 Z" className="fill-success" />
      <path d="M60 22 C66 8 80 8 78 20 C72 18 66 18 60 22 Z" className="fill-success/80" />
      <circle cx="60" cy="66" r="40" className="fill-card stroke-ink" strokeWidth="3" />
      <path d="M24 56 C28 30 92 30 96 56 C84 46 72 42 60 44 C48 42 36 46 24 56 Z" className="fill-sky" />
      <circle cx="45" cy="68" r="6" className="fill-ink" />
      <circle cx="75" cy="68" r="6" className="fill-ink" />
      <circle cx="47" cy="66" r="2" className="fill-card" />
      <circle cx="77" cy="66" r="2" className="fill-card" />
      <ellipse cx="36" cy="82" rx="7" ry="4" className="fill-blush" />
      <ellipse cx="84" cy="82" rx="7" ry="4" className="fill-blush" />
      <path d="M52 84 Q60 91 68 84" className="stroke-ink" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M96 30 l3 7 7 1 -5 5 1 7 -6 -3 -6 3 1 -7 -5 -5 7 -1 z" className="fill-star" />
    </svg>
  );
}
