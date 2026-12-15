/** Inline SVG illustrations of the Christmas guide campaign (no image requests). */

const BULBS = ['#C8473B', '#E3B341', '#7FD1AE', '#C8473B', '#E3B341', '#7FD1AE', '#C8473B', '#E3B341'];

/** String of lights across the top of the page, repeated to fill any width; bulbs twinkle (opacity only). */
export function Garland() {
  return (
    <div className="gf-garland" aria-hidden>
      {[0, 1, 2, 3, 4, 5].map((k) => <GarlandSwag key={k} />)}
    </div>
  );
}

function GarlandSwag() {
  return (
    <svg className="gf-garland-swag" viewBox="0 0 440 44" width="440" height="44" focusable="false">
      <path d="M0 6 Q55 30 110 6 Q165 30 220 6 Q275 30 330 6 Q385 30 440 6" fill="none" stroke="#0B2A20" strokeWidth="2" />
      {BULBS.map((c, i) => {
        // Two bulbs per swag, at t = 0.25 and 0.75 of its curve (y = 6 + 2t(1-t)·24).
        const x = 110 * Math.floor(i / 2) + (i % 2 ? 82.5 : 27.5);
        const y = 15;
        return (
          <g key={i} transform={`translate(${x} ${y})`}>
            <rect x="-2.5" y="-5" width="5" height="5" rx="1" fill="#0B2A20" />
            <ellipse className="gf-bulb" style={{ animationDelay: `${(i % 4) * 0.45}s` }} cx="0" cy="6" rx="5" ry="7" fill={c} />
          </g>
        );
      })}
    </svg>
  );
}

/** Small fir tree with a star. */
export function Tree({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 96 112" aria-hidden focusable="false">
      <path d="M48 4l3.5 7.2 7.9 1.1-5.7 5.6 1.3 7.9L48 22.1l-7 3.7 1.3-7.9-5.7-5.6 7.9-1.1z" fill="#E3B341" />
      <path d="M48 26 L70 54 H58 L78 80 H62 L86 100 H10 L34 80 H18 L38 54 H26 Z" fill="#2F8F6B" />
      <path d="M48 26 L70 54 H58 L78 80 H62 L86 100 H48 Z" fill="#17694C" />
      <rect x="42" y="100" width="12" height="10" rx="2" fill="#7A4A2A" />
      <circle cx="40" cy="62" r="3.2" fill="#C8473B" />
      <circle cx="58" cy="76" r="3.2" fill="#E3B341" />
      <circle cx="34" cy="90" r="3.2" fill="#E3B341" />
      <circle cx="64" cy="92" r="3.2" fill="#C8473B" />
      <circle cx="50" cy="46" r="2.6" fill="#FAFAF7" />
    </svg>
  );
}

/** Gift box with a ribbon. */
export function GiftBox({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 64 64" aria-hidden focusable="false">
      <path d="M32 18c-4-9-16-10-16-3 0 4 7 4 16 3z" fill="none" stroke="#E3B341" strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M32 18c4-9 16-10 16-3 0 4-7 4-16 3z" fill="none" stroke="#E3B341" strokeWidth="3.5" strokeLinejoin="round" />
      <rect x="8" y="26" width="48" height="32" rx="4" fill="#C8473B" />
      <rect x="5" y="18" width="54" height="11" rx="3" fill="#D9574A" />
      <rect x="28" y="18" width="8" height="40" fill="#E3B341" />
    </svg>
  );
}

/** A few snowflakes, positioned by CSS. */
export function Snow() {
  return (
    <svg className="gf-snow" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden focusable="false">
      {[[30, 60, 2], [90, 140, 1.5], [150, 40, 2.5], [210, 110, 1.5], [270, 50, 2], [330, 150, 2.5], [370, 70, 1.5], [60, 220, 2], [190, 230, 1.5], [310, 250, 2], [120, 280, 1.5], [380, 210, 2]].map(([x, y, r], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill="#FAFAF7" opacity={0.18 + (i % 3) * 0.08} />
      ))}
    </svg>
  );
}
