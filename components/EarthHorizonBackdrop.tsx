"use client";

/**
 * Theme-reactive planetary top-hemisphere backdrop spanning from the
 * Contact section through the Footer, inspired by the glowing horizon
 * curvature in primary_image.png.
 */
export function EarthHorizonBackdrop() {
  // Deterministic city-light / network node clusters distributed along the upper globe
  const cityLights: Array<[number, number, number, number]> = [
    [612, 304, 1.5, 0.85],
    [628, 314, 1.2, 0.72],
    [644, 308, 1.8, 0.9],
    [658, 322, 1.3, 0.65],
    [674, 318, 2.0, 0.85],
    [690, 332, 1.4, 0.7],
    [712, 312, 1.5, 0.78],
    [734, 328, 1.8, 0.9],
    [752, 342, 1.4, 0.72],
    [776, 336, 2.1, 0.92],
    [794, 352, 1.6, 0.8],
    [818, 348, 1.9, 0.88],
    [838, 366, 1.5, 0.75],
    [860, 360, 2.0, 0.86],
    [878, 378, 1.3, 0.68],
    [902, 370, 1.7, 0.82],
    [548, 318, 1.3, 0.6],
    [526, 332, 1.5, 0.65],
    [496, 346, 1.4, 0.58],
    [462, 368, 1.2, 0.52],
    [942, 388, 1.4, 0.6],
    [972, 404, 1.2, 0.5],
    [704, 296, 1.2, 0.65],
    [728, 298, 1.4, 0.75],
    [762, 308, 1.3, 0.7],
    [806, 322, 1.4, 0.72],
    [844, 338, 1.6, 0.8],
    [886, 356, 1.3, 0.64],
  ];

  const stars: Array<[number, number, number, number]> = [
    [120, 62, 1.2, 0.45],
    [248, 118, 1.0, 0.35],
    [384, 54, 1.4, 0.5],
    [520, 88, 1.0, 0.32],
    [664, 42, 1.3, 0.42],
    [822, 74, 1.1, 0.38],
    [976, 48, 1.4, 0.48],
    [1132, 96, 1.0, 0.35],
    [1290, 58, 1.2, 0.44],
    [186, 210, 1.1, 0.3],
    [1224, 198, 1.2, 0.34],
  ];

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* Broad atmospheric bloom rising from the curved horizon */}
      <div
        className="absolute inset-x-0 bottom-[-40px] h-[520px] opacity-65 theme-transition"
        style={{
          background:
            "radial-gradient(ellipse 68% 58% at 50% 82%, var(--accent-glow) 0%, var(--accent-soft) 38%, transparent 74%)",
        }}
      />

      {/* Top hemisphere Earth SVG */}
      <svg
        viewBox="0 0 1440 520"
        preserveAspectRatio="xMidYMax slice"
        className="absolute inset-x-0 bottom-0 h-full w-full min-w-[960px]"
        fill="none"
      >
        <defs>
          {/* Atmosphere outer halo along the top limb */}
          <radialGradient id="earth-atmo-halo" cx="50%" cy="100%" r="58%">
            <stop offset="68%" stopColor="var(--accent-bright)" stopOpacity="0" />
            <stop offset="86%" stopColor="var(--accent)" stopOpacity="0.34" />
            <stop offset="93%" stopColor="var(--accent-bright)" stopOpacity="0.62" />
            <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
          </radialGradient>

          {/* Deep dark globe interior fading to illuminated rim */}
          <radialGradient id="earth-body-grad" cx="50%" cy="28%" r="76%">
            <stop offset="0%" stopColor="var(--accent-bright)" stopOpacity="0.34" />
            <stop offset="16%" stopColor="var(--accent)" stopOpacity="0.22" />
            <stop offset="48%" stopColor="var(--bg-primary)" stopOpacity="0.96" />
            <stop offset="100%" stopColor="#020306" stopOpacity="1" />
          </radialGradient>

          {/* Soft glow filter for the rim line */}
          <filter id="earth-rim-glow" x="-15%" y="-40%" width="130%" height="180%">
            <feGaussianBlur stdDeviation="7" result="blur1" />
            <feGaussianBlur stdDeviation="16" result="blur2" />
            <feMerge>
              <feMergeNode in="blur2" />
              <feMergeNode in="blur1" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          {/* Clip everything inside the planet hemisphere */}
          <clipPath id="earth-clip">
            <circle cx="720" cy="1235" r="1020" />
          </clipPath>
        </defs>

        {/* Subtle background stars above the horizon */}
        {stars.map(([cx, cy, r, op], i) => (
          <circle
            key={`s-${i}`}
            cx={cx}
            cy={cy}
            r={r}
            fill="#F5F2EE"
            opacity={op}
          />
        ))}

        {/* Sweeping orbital energy arcs crossing behind the planet */}
        <path
          d="M -60 440 Q 380 155 720 245 T 1500 185"
          stroke="var(--accent-bright)"
          strokeOpacity="0.28"
          strokeWidth="1.2"
        />
        <path
          d="M 110 500 Q 520 190 910 272 T 1480 390"
          stroke="var(--accent)"
          strokeOpacity="0.22"
          strokeWidth="1"
        />

        {/* Outer atmospheric halo ring */}
        <circle
          cx="720"
          cy="1235"
          r="1038"
          fill="none"
          stroke="var(--accent-glow)"
          strokeWidth="52"
          opacity="0.38"
          style={{ filter: "blur(20px)" }}
        />

        {/* Main Earth Top Hemisphere */}
        <g clipPath="url(#earth-clip)">
          <circle cx="720" cy="1235" r="1020" fill="url(#earth-body-grad)" />

          {/* Faint cloud / surface atmospheric sheen */}
          <ellipse
            cx="680"
            cy="245"
            rx="420"
            ry="88"
            fill="var(--accent-bright)"
            opacity="0.18"
            style={{ filter: "blur(22px)" }}
          />
          <ellipse
            cx="820"
            cy="315"
            rx="280"
            ry="62"
            fill="var(--accent)"
            opacity="0.15"
            style={{ filter: "blur(18px)" }}
          />

          {/* Subtle curved latitude / longitude gridlines */}
          <ellipse
            cx="720"
            cy="410"
            rx="620"
            ry="135"
            stroke="var(--accent-bright)"
            strokeOpacity="0.14"
            strokeWidth="1"
          />
          <ellipse
            cx="720"
            cy="510"
            rx="780"
            ry="175"
            stroke="var(--accent)"
            strokeOpacity="0.11"
            strokeWidth="0.9"
          />
          <path
            d="M 720 215 Q 640 390 560 560"
            stroke="var(--accent-bright)"
            strokeOpacity="0.1"
            strokeWidth="0.9"
          />
          <path
            d="M 720 215 Q 810 390 910 560"
            stroke="var(--accent-bright)"
            strokeOpacity="0.1"
            strokeWidth="0.9"
          />
          <path
            d="M 720 215 Q 500 365 300 540"
            stroke="var(--accent)"
            strokeOpacity="0.08"
            strokeWidth="0.8"
          />
          <path
            d="M 720 215 Q 940 365 1140 540"
            stroke="var(--accent)"
            strokeOpacity="0.08"
            strokeWidth="0.8"
          />

          {/* Faint organic continent / coastal light contours */}
          <path
            d="M 555 296 Q 608 276 664 294 T 764 314 Q 828 306 882 342 T 968 396"
            stroke="var(--accent-bright)"
            strokeOpacity="0.28"
            strokeWidth="1.4"
            fill="none"
          />
          <path
            d="M 608 318 Q 664 332 728 348 T 848 378"
            stroke="#F5F2EE"
            strokeOpacity="0.12"
            strokeWidth="1"
            strokeDasharray="2 6"
            fill="none"
          />

          {/* Glowing city light clusters / data nodes across the illuminated limb */}
          {cityLights.map(([cx, cy, r, op], i) => (
            <g key={`c-${i}`}>
              <circle
                cx={cx}
                cy={cy - 18}
                r={r * 3.2}
                fill={i % 3 === 0 ? "#F5F2EE" : "var(--accent-bright)"}
                opacity={op * 0.24}
              />
              <circle
                cx={cx}
                cy={cy - 18}
                r={r}
                fill={i % 2 === 0 ? "#F5F2EE" : "var(--accent-bright)"}
                opacity={op}
              />
            </g>
          ))}
        </g>

        {/* Crisp glowing horizon limb arc aligned exactly with circle (720, 1235, r=1020) */}
        <path
          d="M 0 512.5 A 1020 1020 0 0 1 1440 512.5"
          stroke="var(--accent-bright)"
          strokeWidth="3"
          filter="url(#earth-rim-glow)"
          opacity="0.96"
        />
        <path
          d="M 0 512.5 A 1020 1020 0 0 1 1440 512.5"
          stroke="#F5F2EE"
          strokeWidth="1"
          opacity="0.78"
        />
      </svg>
    </div>
  );
}
