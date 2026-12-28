/**
 * High-craft inline vector aurora ribbons, polar wave horizons, glowing orb shield,
 * and cosmic Earth-from-space horizon matching the uploaded design inspiration.
 */

export function LinkShieldLogo({ className = 'w-9 h-9' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 44 44"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="ls-shield-fill" x1="8" y1="4" x2="36" y2="40" gradientUnits="userSpaceOnUse">
          <stop stopColor="#34D399" />
          <stop offset="0.5" stopColor="#14B8C4" />
          <stop offset="1" stopColor="#0B4F8A" />
        </linearGradient>
        <linearGradient id="ls-shield-rim" x1="22" y1="3" x2="22" y2="41" gradientUnits="userSpaceOnUse">
          <stop stopColor="#ECFDF5" stopOpacity="0.95" />
          <stop offset="1" stopColor="#67E8F9" stopOpacity="0.35" />
        </linearGradient>
      </defs>
      <path
        d="M22 3.5L7 9.4V20.5C7 30.2 13.5 37.6 22 40.5C30.5 37.6 37 30.2 37 20.5V9.4L22 3.5Z"
        fill="url(#ls-shield-fill)"
        stroke="url(#ls-shield-rim)"
        strokeWidth="1.6"
      />
      <path
        d="M19 24.4L25 18.4"
        stroke="#FFFFFF"
        strokeWidth="2.3"
        strokeLinecap="round"
      />
      <path
        d="M17.8 21.6L16 23.4C14.4 25 14.4 27.6 16 29.2C17.6 30.8 20.2 30.8 21.8 29.2L23.6 27.4"
        stroke="#FFFFFF"
        strokeWidth="2.3"
        strokeLinecap="round"
      />
      <path
        d="M26.2 22.4L28 20.6C29.6 19 29.6 16.4 28 14.8C26.4 13.2 23.8 13.2 22.2 14.8L20.4 16.6"
        stroke="#CCFBF1"
        strokeWidth="2.3"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Welcome Screen silky orbital rings + glowing blue-cyan light highway wave at the bottom.
 */
export function WelcomeAuroraArt() {
  return (
    <svg
      viewBox="0 0 320 620"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="pointer-events-none absolute inset-0 h-full w-full"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="wel-streak-1" x1="0" y1="450" x2="320" y2="540" gradientUnits="userSpaceOnUse">
          <stop stopColor="#22D3EE" stopOpacity="0" />
          <stop offset="0.35" stopColor="#38BDF8" stopOpacity="0.9" />
          <stop offset="0.7" stopColor="#E0F2FE" stopOpacity="1" />
          <stop offset="1" stopColor="#0EA5E9" stopOpacity="0.3" />
        </linearGradient>
        <linearGradient id="wel-streak-2" x1="320" y1="470" x2="0" y2="620" gradientUnits="userSpaceOnUse">
          <stop stopColor="#0284C7" stopOpacity="0.1" />
          <stop offset="0.45" stopColor="#38BDF8" stopOpacity="0.85" />
          <stop offset="0.75" stopColor="#A5F3FC" stopOpacity="0.95" />
          <stop offset="1" stopColor="#1D4ED8" stopOpacity="0.2" />
        </linearGradient>
        <radialGradient id="wel-highway-glow" cx="50%" cy="88%" r="55%">
          <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.65" />
          <stop offset="52%" stopColor="#0284C7" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#020B17" stopOpacity="0" />
        </radialGradient>
        <filter id="wel-blur-sm" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
        <filter id="wel-blur-lg" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="14" />
        </filter>
      </defs>

      {/* Subtle orbital arcs in top right like inspiration */}
      <circle cx="290" cy="40" r="145" stroke="#99F6E4" strokeOpacity="0.32" strokeWidth="1" />
      <circle cx="250" cy="70" r="95" stroke="#5EEAD4" strokeOpacity="0.2" strokeWidth="1" />
      <circle cx="195" cy="96" r="2.2" fill="#ECFDF5" fillOpacity="0.8" />
      <circle cx="242" cy="142" r="2.4" fill="#CCFBF1" fillOpacity="0.75" />
      <circle cx="94" cy="112" r="1.4" fill="#FFFFFF" fillOpacity="0.65" />

      {/* Bottom sweeping electric blue aurora highway */}
      <ellipse cx="160" cy="548" rx="220" ry="120" fill="url(#wel-highway-glow)" filter="url(#wel-blur-lg)" />

      {/* Layered flowing speed ribbons */}
      <path
        d="M-20 432C58 468 120 470 340 436"
        stroke="url(#wel-streak-1)"
        strokeWidth="2.4"
        opacity="0.75"
      />
      <path
        d="M-20 448C78 486 155 488 340 458"
        stroke="url(#wel-streak-1)"
        strokeWidth="5"
        opacity="0.45"
        filter="url(#wel-blur-sm)"
      />
      <path
        d="M-30 568C95 516 185 492 350 474"
        stroke="url(#wel-streak-2)"
        strokeWidth="3.5"
        opacity="0.92"
      />
      <path
        d="M-20 602C115 538 205 504 345 486"
        stroke="#7DD3FC"
        strokeWidth="1.8"
        opacity="0.82"
      />
      <path
        d="M15 628C145 552 228 518 350 496"
        stroke="#E0F2FE"
        strokeWidth="1.4"
        opacity="0.72"
      />
      <path
        d="M-30 536C72 508 166 490 340 468"
        stroke="#0EA5E9"
        strokeWidth="14"
        opacity="0.28"
        filter="url(#wel-blur-lg)"
      />
      {/* Bright glowing light sweep arc top-left */}
      <path
        d="M-10 156C38 148 80 158 118 178"
        stroke="#A7F3D0"
        strokeOpacity="0.45"
        strokeWidth="1.2"
      />
    </svg>
  );
}

/**
 * Dashboard horizontal cyan concentric wave halo sitting directly behind the bold white arc gauge.
 */
export function DashboardWaveGrid() {
  return (
    <svg
      viewBox="0 0 360 180"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="pointer-events-none absolute inset-x-0 top-12 h-[196px] w-full"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="dw-center-glow" cx="50%" cy="54%" r="50%">
          <stop offset="0%" stopColor="#19D3DC" stopOpacity="0.34" />
          <stop offset="55%" stopColor="#0E6F9E" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#020B15" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="180" cy="108" rx="170" ry="70" fill="url(#dw-center-glow)" />
      {[0, 1, 2, 3, 4, 5, 6].map((idx) => (
        <ellipse
          key={idx}
          cx="180"
          cy={118 + idx * 5}
          rx={92 + idx * 24}
          ry={38 + idx * 9}
          stroke="#38BDF8"
          strokeOpacity={0.22 - idx * 0.025}
          strokeWidth="0.9"
        />
      ))}
      <line x1="0" y1="126" x2="360" y2="126" stroke="#22D3EE" strokeOpacity="0.22" strokeWidth="1" />
      <line x1="0" y1="130" x2="360" y2="130" stroke="#38BDF8" strokeOpacity="0.14" strokeWidth="0.8" />
    </svg>
  );
}

/**
 * Check Links / Scan Results silky emerald-green & cyan aurora ribbon header with centered shield orb.
 */
export function CheckLinksRibbonHeader() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <svg
        viewBox="0 0 360 190"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="rib-green" x1="-10" y1="90" x2="360" y2="140" gradientUnits="userSpaceOnUse">
            <stop stopColor="#22C55E" stopOpacity="0.1" />
            <stop offset="0.3" stopColor="#4ADE80" stopOpacity="0.85" />
            <stop offset="0.52" stopColor="#E0F2FE" stopOpacity="0.95" />
            <stop offset="0.78" stopColor="#2DD4BF" stopOpacity="0.72" />
            <stop offset="1" stopColor="#0EA5E9" stopOpacity="0.08" />
          </linearGradient>
          <linearGradient id="rib-cyan" x1="0" y1="140" x2="360" y2="68" gradientUnits="userSpaceOnUse">
            <stop stopColor="#06B6D4" stopOpacity="0" />
            <stop offset="0.28" stopColor="#5EEAD4" stopOpacity="0.78" />
            <stop offset="0.62" stopColor="#38BDF8" stopOpacity="0.88" />
            <stop offset="1" stopColor="#34D399" stopOpacity="0.2" />
          </linearGradient>
          <filter id="rib-blur" x="-20%" y="-30%" width="140%" height="160%">
            <feGaussianBlur stdDeviation="7" />
          </filter>
        </defs>

        {/* Soft silk glow waves */}
        <path
          d="M-20 124C58 68 122 152 206 106C268 72 316 112 380 80"
          stroke="url(#rib-green)"
          strokeWidth="12"
          opacity="0.36"
          filter="url(#rib-blur)"
        />
        <path
          d="M-15 112C54 64 114 146 196 104C258 72 308 118 378 76"
          stroke="url(#rib-green)"
          strokeWidth="2.1"
        />
        <path
          d="M-15 128C62 84 128 164 214 118C276 84 322 124 380 94"
          stroke="url(#rib-cyan)"
          strokeWidth="1.6"
          opacity="0.85"
        />
        <path
          d="M-10 144C76 112 138 172 222 124C286 88 330 132 380 108"
          stroke="url(#rib-cyan)"
          strokeWidth="1"
          opacity="0.6"
        />
        <path
          d="M-15 102C48 76 122 134 198 118C276 102 318 148 380 124"
          stroke="#A7F3D0"
          strokeOpacity="0.45"
          strokeWidth="1"
        />
      </svg>
    </div>
  );
}

/**
 * Dramatic cosmic Earth-from-space curving horizon card echoing the right inspiration screen.
 */
export function RichEarthHorizon({ riskColor = '#22D3EE' }: { riskColor?: string }) {
  return (
    <div className="relative h-[132px] w-full overflow-hidden rounded-2xl border border-[#8CE7F5]/20 bg-[#020812] shadow-[inset_0_0_24px_rgba(14,165,233,0.18)]">
      <svg
        viewBox="0 0 340 136"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="earth-halo" cx="50%" cy="62%" r="60%">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.48" />
            <stop offset="48%" stopColor={riskColor} stopOpacity="0.22" />
            <stop offset="100%" stopColor="#020812" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="earth-surface" cx="50%" cy="130%" r="88%">
            <stop offset="0%" stopColor="#020C18" />
            <stop offset="58%" stopColor="#04182D" />
            <stop offset="84%" stopColor="#083C63" />
            <stop offset="96%" stopColor="#1D9AC9" />
            <stop offset="100%" stopColor="#CCFBF1" />
          </radialGradient>
          <linearGradient id="earth-rim-arc" x1="20" y1="88" x2="320" y2="88" gradientUnits="userSpaceOnUse">
            <stop stopColor="#0EA5E9" stopOpacity="0" />
            <stop offset="0.22" stopColor="#22D3EE" stopOpacity="0.88" />
            <stop offset="0.5" stopColor="#F0F9FF" stopOpacity="1" />
            <stop offset="0.78" stopColor={riskColor} stopOpacity="0.9" />
            <stop offset="1" stopColor="#0284C7" stopOpacity="0" />
          </linearGradient>
          <filter id="earth-blur" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="8" />
          </filter>
        </defs>

        <rect width="340" height="136" fill="#01060E" />
        {/* Starfield */}
        <circle cx="32" cy="22" r="0.9" fill="#E0F2FE" fillOpacity="0.65" />
        <circle cx="76" cy="14" r="1.1" fill="#BAE6FD" fillOpacity="0.55" />
        <circle cx="118" cy="26" r="0.7" fill="#FFFFFF" fillOpacity="0.45" />
        <circle cx="170" cy="12" r="1" fill="#CFFAFE" fillOpacity="0.5" />
        <circle cx="222" cy="24" r="0.8" fill="#FFFFFF" fillOpacity="0.55" />
        <circle cx="272" cy="16" r="1.1" fill="#99F6E4" fillOpacity="0.6" />
        <circle cx="312" cy="30" r="0.9" fill="#BAE6FD" fillOpacity="0.5" />
        <circle cx="52" cy="48" r="0.7" fill="#FFFFFF" fillOpacity="0.35" />
        <circle cx="294" cy="52" r="0.8" fill="#E0F2FE" fillOpacity="0.4" />

        {/* Atmospheric blue-cyan halo */}
        <ellipse cx="170" cy="78" rx="160" ry="42" fill="url(#earth-halo)" filter="url(#earth-blur)" />

        {/* Planet curve */}
        <ellipse cx="170" cy="226" rx="228" ry="178" fill="url(#earth-surface)" />

        {/* Subtle luminous horizon flare */}
        <path
          d="M-6 122C46 66 106 48 170 48C234 48 294 66 346 122"
          stroke="url(#earth-rim-arc)"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          d="M-6 126C48 72 108 54 170 54C232 54 292 72 346 126"
          stroke="#38BDF8"
          strokeOpacity="0.3"
          strokeWidth="12"
          filter="url(#earth-blur)"
        />

        {/* Golden city light clusters across the dark curvature */}
        <g opacity="0.85">
          <circle cx="116" cy="96" r="1.6" fill="#FDE68A" />
          <circle cx="122" cy="94" r="1.1" fill="#FEF3C7" />
          <circle cx="128" cy="100" r="0.9" fill="#FBBF24" />
          <circle cx="152" cy="84" r="1.4" fill="#FEF08A" />
          <circle cx="160" cy="86" r="1.9" fill="#FDE68A" />
          <circle cx="168" cy="82" r="1.2" fill="#FFFFFF" />
          <circle cx="178" cy="88" r="1.5" fill="#FDE68A" />
          <circle cx="192" cy="94" r="1.1" fill="#FEF3C7" />
          <circle cx="212" cy="88" r="1.7" fill="#FDE68A" />
          <circle cx="220" cy="92" r="1" fill="#F59E0B" />
          <circle cx="232" cy="98" r="1.4" fill="#FEF08A" />
          <circle cx="144" cy="108" r="1" fill="#FDE68A" />
          <circle cx="174" cy="106" r="1.3" fill="#FCD34D" />
          <circle cx="204" cy="108" r="1.2" fill="#FEF08A" />
          <path d="M122 94L160 86L178 88L212 88L232 98" stroke="#FDE68A" strokeOpacity="0.22" strokeWidth="0.7" />
        </g>

        {/* Subtle crisp vignette */}
        <rect width="340" height="136" fill="url(#earth-halo)" opacity="0.16" />
      </svg>
    </div>
  );
}
