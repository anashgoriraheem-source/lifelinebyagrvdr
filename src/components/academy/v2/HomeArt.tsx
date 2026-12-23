import { useId } from "react";

/**
 * Original inline SVG art for the Academy home: the gothic skyline behind the
 * hero, the small robot companion, the level crest, the rewards chest and the
 * laurel banner. Everything is hand-built SVG in the crimson/gold palette —
 * no raster assets, no network requests and no third-party characters.
 */

export function CastleSkyline({ className }: { className?: string }) {
  const raw = useId();
  const uid = raw.replace(/[^a-zA-Z0-9_-]/g, "");
  const sky = `lah-sky-${uid}`;
  const glow = `lah-glow-${uid}`;
  return (
    <svg
      className={className}
      viewBox="0 0 1200 340"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={sky} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a0410" />
          <stop offset="0.55" stopColor="#170310" />
          <stop offset="1" stopColor="#090003" />
        </linearGradient>
        <radialGradient id={glow} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ff4a5e" stopOpacity="0.55" />
          <stop offset="0.6" stopColor="#a8101f" stopOpacity="0.18" />
          <stop offset="1" stopColor="#a8101f" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1200" height="340" fill={`url(#${sky})`} />
      <circle cx="905" cy="96" r="150" fill={`url(#${glow})`} />
      <circle cx="905" cy="96" r="46" fill="#f7e3c0" opacity="0.9" />
      <circle cx="921" cy="84" r="42" fill="#170310" opacity="0.55" />
      {/* far towers */}
      <g fill="#1d0410" opacity="0.85">
        <path d="M40 340V210l26-30 26 30v130z" />
        <path d="M110 340V190l34-42 34 42v150z" />
        <path d="M300 340V230l22-26 22 26v110z" />
        <path d="M700 340V200l30-36 30 36v140z" />
        <path d="M1080 340V205l28-34 28 34v135z" />
        <path d="M1140 340V245l20-24 20 24v95z" />
      </g>
      {/* main castle */}
      <g fill="#12020a">
        <path d="M470 340V150l18-58 18 58v190z" />
        <path d="M520 340V120l22-72 22 72v220z" />
        <path d="M596 340V170l16-52 16 52v170z" />
        <path d="M380 340V210h80v130z" />
        <path d="M620 340V210h96v130z" />
        <path d="M340 340V246h60v94z" />
        <path d="M700 340V246h54v94z" />
      </g>
      {/* battlements */}
      <g fill="#12020a">
        {Array.from({ length: 9 }, (_, i) => (
          <rect key={i} x={338 + i * 22} y={232} width="12" height="14" />
        ))}
        {Array.from({ length: 7 }, (_, i) => (
          <rect key={i} x={470 + i * 18} y={140} width="10" height="12" />
        ))}
      </g>
      {/* lit windows */}
      <g fill="#f9a63a" opacity="0.75">
        <rect x="392" y="240" width="8" height="16" rx="2" />
        <rect x="412" y="240" width="8" height="16" rx="2" />
        <rect x="536" y="176" width="8" height="18" rx="2" />
        <rect x="536" y="212" width="8" height="18" rx="2" />
        <rect x="556" y="176" width="8" height="18" rx="2" />
        <rect x="646" y="240" width="8" height="16" rx="2" />
        <rect x="668" y="240" width="8" height="16" rx="2" />
      </g>
      {/* foreground hills + fog */}
      <path d="M0 340V296c90-26 170-18 260-4 90 14 180 22 280 6 120-19 240-34 380-16 100 13 190 26 280 10v48z" fill="#0d0207" />
      <path d="M0 340v-22c150-18 260 8 400 14 150 6 300-24 460-22 130 2 240 16 340 8v22z" fill="#080002" opacity="0.9" />
    </svg>
  );
}

/** A small white helper robot with a red cross — the academy mascot's companion. */
export function BotCompanion({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 160 190" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="bot-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#7fd3ff" stopOpacity="0.6" />
          <stop offset="1" stopColor="#7fd3ff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="bot-shell" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fdfbff" />
          <stop offset="1" stopColor="#cdd3e2" />
        </linearGradient>
      </defs>
      <ellipse cx="80" cy="176" rx="46" ry="9" fill="#000" opacity="0.45" />
      <circle cx="80" cy="86" r="72" fill="url(#bot-glow)" />
      <path d="M80 34v-10" stroke="#9aa6bd" strokeWidth="4" strokeLinecap="round" />
      <circle cx="80" cy="20" r="7" fill="#f0091f" />
      <rect x="30" y="34" width="100" height="88" rx="30" fill="url(#bot-shell)" stroke="#8b93a8" strokeWidth="2" />
      <rect x="42" y="52" width="76" height="48" rx="20" fill="#0a0f1f" />
      <circle cx="63" cy="76" r="9" fill="#5fd0ff" />
      <circle cx="97" cy="76" r="9" fill="#5fd0ff" />
      <circle cx="60" cy="73" r="3" fill="#ffffff" />
      <circle cx="94" cy="73" r="3" fill="#ffffff" />
      <rect x="70" y="96" width="20" height="4" rx="2" fill="#5fd0ff" opacity="0.7" />
      <rect x="24" y="112" width="112" height="52" rx="22" fill="url(#bot-shell)" stroke="#8b93a8" strokeWidth="2" />
      <rect x="66" y="122" width="28" height="32" rx="6" fill="#f0091f" />
      <rect x="75" y="128" width="10" height="20" rx="2" fill="#fff" />
      <rect x="70" y="133" width="20" height="10" rx="2" fill="#fff" />
      <rect x="8" y="118" width="16" height="40" rx="8" fill="#e2e6f0" stroke="#8b93a8" strokeWidth="2" />
      <rect x="136" y="118" width="16" height="40" rx="8" fill="#e2e6f0" stroke="#8b93a8" strokeWidth="2" />
      <path d="M52 44c8-10 48-10 56 0" fill="none" stroke="#b91f35" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

export function GoldCrest({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 80 92" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="crest-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffe2a1" />
          <stop offset="0.45" stopColor="#e0a83f" />
          <stop offset="1" stopColor="#8d5a1c" />
        </linearGradient>
      </defs>
      <path
        d="M40 3l32 11v33c0 21-14 34-32 42C22 81 8 68 8 47V14z"
        fill="url(#crest-gold)"
        stroke="#5e3a12"
        strokeWidth="2"
      />
      <path
        d="M40 11l24 8v28c0 16-10 26-24 33-14-7-24-17-24-33V19z"
        fill="#3a0a14"
        stroke="#f0c36a"
        strokeWidth="1.5"
      />
      <path d="M40 24c7 0 12 5 12 12s-5 12-12 12-12-5-12-12 5-12 12-12z" fill="#e0247a" opacity="0.9" />
      <path d="M37 28h6v6h6v6h-6v6h-6v-6h-6v-6h6z" fill="#fff4e0" />
    </svg>
  );
}

export function TreasureChest({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 200 160" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="chest-glow" cx="0.5" cy="0.4" r="0.6">
          <stop offset="0" stopColor="#ffd479" stopOpacity="0.75" />
          <stop offset="1" stopColor="#ff8a1f" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="chest-wood" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7a2318" />
          <stop offset="1" stopColor="#3a0c0a" />
        </linearGradient>
      </defs>
      <ellipse cx="100" cy="138" rx="70" ry="12" fill="#000" opacity="0.5" />
      <circle cx="100" cy="78" r="72" fill="url(#chest-glow)" />
      <path d="M34 60c0-16 14-26 66-26s66 10 66 26v10H34z" fill="url(#chest-wood)" stroke="#d9a441" strokeWidth="3" />
      <rect x="34" y="70" width="132" height="56" rx="8" fill="url(#chest-wood)" stroke="#d9a441" strokeWidth="3" />
      <rect x="34" y="66" width="132" height="10" fill="#d9a441" opacity="0.85" />
      <rect x="90" y="70" width="20" height="34" rx="4" fill="#f0c36a" />
      <circle cx="100" cy="86" r="5" fill="#3a0c0a" />
      <rect x="52" y="82" width="8" height="44" rx="3" fill="#d9a441" opacity="0.55" />
      <rect x="140" y="82" width="8" height="44" rx="3" fill="#d9a441" opacity="0.55" />
      <g fill="#ffe2a1">
        <circle cx="72" cy="58" r="3" />
        <circle cx="124" cy="52" r="2.5" />
        <circle cx="108" cy="64" r="2" />
      </g>
    </svg>
  );
}

export function LaurelWreath({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 240 40" aria-hidden="true" focusable="false">
      <g fill="none" stroke="#d9a441" strokeWidth="1.8" strokeLinecap="round" opacity="0.85">
        <path d="M6 30c22 4 44-4 58-16" />
        <path d="M234 30c-22 4-44-4-58-16" />
      </g>
      <g fill="#d9a441" opacity="0.85">
        {Array.from({ length: 7 }, (_, i) => (
          <ellipse key={i} cx={10 + i * 8} cy={26 - i * 3} rx="4.6" ry="2.4" transform={`rotate(${-24 - i * 4} ${10 + i * 8} ${26 - i * 3})`} />
        ))}
        {Array.from({ length: 7 }, (_, i) => (
          <ellipse key={i} cx={230 - i * 8} cy={26 - i * 3} rx="4.6" ry="2.4" transform={`rotate(${24 + i * 4} ${230 - i * 8} ${26 - i * 3})`} />
        ))}
      </g>
    </svg>
  );
}
