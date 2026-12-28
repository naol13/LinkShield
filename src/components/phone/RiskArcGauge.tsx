interface RiskArcGaugeProps {
  value: number;
  maxValue: number;
  displayValue: string;
  caption: string;
  accentColor?: string;
  size?: 'home' | 'result';
}

export function RiskArcGauge({
  value,
  maxValue,
  displayValue,
  caption,
  accentColor = '#FFFFFF',
  size = 'home',
}: RiskArcGaugeProps) {
  const ratio = maxValue <= 0 ? 0 : Math.min(1, Math.max(0, value / maxValue));
  const width = size === 'home' ? 236 : 196;
  const height = size === 'home' ? 132 : 112;
  const cx = width / 2;
  const cy = height - 8;
  const r = size === 'home' ? 88 : 74;
  const strokeWidth = size === 'home' ? 24 : 16;

  // Slightly wider arch matching the bold ring in the inspiration image
  const arcLength = Math.PI * r;
  const dashOffset = arcLength * (1 - ratio);
  const gradientId = size === 'home' ? 'ls-inspo-arc-home' : 'ls-inspo-arc-result';

  return (
    <div className="relative flex flex-col items-center justify-center">
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        className="overflow-visible"
        role="img"
        aria-label={`${caption}: ${displayValue}`}
      >
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="100%" x2="100%" y2="0%">
            {size === 'home' ? (
              <>
                <stop offset="0%" stopColor="#99F6E4" />
                <stop offset="28%" stopColor="#ECFEFF" />
                <stop offset="68%" stopColor="#FFFFFF" />
                <stop offset="100%" stopColor="#CFFAFE" />
              </>
            ) : (
              <>
                <stop offset="0%" stopColor={accentColor} stopOpacity="0.82" />
                <stop offset="100%" stopColor={accentColor} />
              </>
            )}
          </linearGradient>
          <filter id={`ls-thick-glow-${size}`} x="-35%" y="-35%" width="170%" height="170%">
            <feGaussianBlur stdDeviation={size === 'home' ? '8' : '5'} result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Faint outer track */}
        <path
          d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
          fill="none"
          stroke={size === 'home' ? 'rgba(180, 248, 255, 0.16)' : 'rgba(148, 197, 212, 0.16)'}
          strokeWidth={strokeWidth}
          strokeLinecap="butt"
        />

        {/* Thick luminous arc */}
        {ratio > 0 && (
          <path
            d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
            fill="none"
            stroke={`url(#${gradientId})`}
            strokeWidth={strokeWidth}
            strokeLinecap="butt"
            strokeDasharray={arcLength}
            strokeDashoffset={dashOffset}
            filter={`url(#ls-thick-glow-${size})`}
            style={{ transition: 'stroke-dashoffset 280ms cubic-bezier(0.16, 1, 0.3, 1)' }}
          />
        )}
      </svg>

      <div className="pointer-events-none absolute bottom-1.5 flex flex-col items-center text-center">
        <span
          className={`font-display font-bold tracking-tight text-white tabular-nums ${
            size === 'home' ? 'text-[34px] leading-none' : 'text-[28px] leading-none'
          }`}
        >
          {displayValue}
        </span>
        <span className="mt-1 text-[11px] font-medium text-[#CBE8EF]">{caption}</span>
      </div>
    </div>
  );
}
