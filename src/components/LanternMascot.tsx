export type LanternState = 'fasting' | 'exempt' | 'qada';

interface LanternMascotProps {
  state: LanternState;
  size?: number;
  isDark?: boolean;
}

export function LanternMascot({
  state,
  size = 54,
  isDark = false,
}: LanternMascotProps) {
  const glowOpacity =
    state === 'fasting'
      ? isDark
        ? 0.45
        : 0.38
      : state === 'qada'
        ? isDark
          ? 0.42
          : 0.34
        : isDark
          ? 0.32
          : 0.24;

  const brassDark = isDark ? '#9B6F3E' : '#8C6234';
  const brassMid = isDark ? '#C8965A' : '#B98448';
  const brassLight = isDark ? '#E3B983' : '#D9A86C';
  const glassTop =
    state === 'exempt' ? '#FFF6E6' : state === 'qada' ? '#FFF8E8' : '#FFFBF0';
  const glassBottom =
    state === 'exempt' ? '#E8BA7E' : state === 'qada' ? '#F0C57E' : '#F3CA7A';

  return (
    <span className={`lantern-wrap ${state}`} style={{ width: size, height: size }}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        className="lantern-svg"
        style={{ flexShrink: 0 }}
      >
      <defs>
        <radialGradient id="lanternHalo" cx="50%" cy="54%" r="48%">
          <stop offset="0%" stopColor="#E6B267" stopOpacity={glowOpacity} />
          <stop
            offset="65%"
            stopColor="#C98F52"
            stopOpacity={glowOpacity * 0.35}
          />
          <stop offset="100%" stopColor="#C98F52" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="glassFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={glassTop} />
          <stop offset="100%" stopColor={glassBottom} />
        </linearGradient>
      </defs>

      <circle cx="32" cy="35" r="28" fill="url(#lanternHalo)" />

      {state === 'qada' && (
        <>
          <path
            d="M13 18 L14.4 21.2 L17.6 22.6 L14.4 24 L13 27.2 L11.6 24 L8.4 22.6 L11.6 21.2 Z"
            fill={brassLight}
          />
          <path
            d="M52 14 L53 16.5 L55.5 17.5 L53 18.5 L52 21 L51 18.5 L48.5 17.5 L51 16.5 Z"
            fill={brassLight}
          />
          <circle cx="50" cy="32" r="1.6" fill={brassLight} opacity={0.85} />
        </>
      )}

      {state === 'fasting' && (
        <>
          <path
            d="M12 24 L15.5 26"
            stroke={brassLight}
            strokeWidth="1.6"
            strokeLinecap="round"
            opacity={0.75}
          />
          <path
            d="M52 24 L48.5 26"
            stroke={brassLight}
            strokeWidth="1.6"
            strokeLinecap="round"
            opacity={0.75}
          />
          <path
            d="M10 36 L14 36"
            stroke={brassLight}
            strokeWidth="1.6"
            strokeLinecap="round"
            opacity={0.6}
          />
          <path
            d="M54 36 L50 36"
            stroke={brassLight}
            strokeWidth="1.6"
            strokeLinecap="round"
            opacity={0.6}
          />
        </>
      )}

      <circle cx="32" cy="9" r="3.4" stroke={brassDark} strokeWidth="2.2" />

      <path
        d="M23 20 C23 14.5 27 12.2 32 12.2 C37 12.2 41 14.5 41 20 Z"
        fill={brassMid}
        stroke={brassDark}
        strokeWidth="1.4"
      />
      <rect x="20.5" y="19.5" width="23" height="3.2" rx="1.6" fill={brassDark} />

      <path
        d="M22.5 22.7 H41.5 L43.2 47.2 C43.3 49.4 41.6 51.2 39.4 51.2 H24.6 C22.4 51.2 20.7 49.4 20.8 47.2 L22.5 22.7 Z"
        fill="url(#glassFill)"
        stroke={brassDark}
        strokeWidth="1.8"
      />

      <path
        d="M25.5 23 L24.6 50.5"
        stroke={brassMid}
        strokeWidth="1.1"
        opacity={0.55}
      />
      <path
        d="M38.5 23 L39.4 50.5"
        stroke={brassMid}
        strokeWidth="1.1"
        opacity={0.55}
      />

      <ellipse
        cx="32"
        cy="36"
        rx={state === 'exempt' ? '6.5' : '7.5'}
        ry={state === 'exempt' ? '8' : '9.5'}
        fill="#FFFDF5"
        opacity={state === 'exempt' ? 0.52 : 0.72}
      />

      {state === 'exempt' ? (
        <>
          <path
            d="M27.2 36.2 Q28.8 37.8 30.4 36.2"
            stroke="#6E4924"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M33.6 36.2 Q35.2 37.8 36.8 36.2"
            stroke="#6E4924"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M30.5 40.3 Q32 41.5 33.5 40.3"
            stroke="#6E4924"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </>
      ) : (
        <>
          <circle cx="28.8" cy="36" r="1.45" fill="#6E4924" />
          <circle cx="35.2" cy="36" r="1.45" fill="#6E4924" />
          <path
            d="M29.8 40 Q32 42 34.2 40"
            stroke="#6E4924"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </>
      )}

      <rect
        x="19.5"
        y="50.8"
        width="25"
        height="3.2"
        rx="1.6"
        fill={brassMid}
        stroke={brassDark}
        strokeWidth="1.2"
      />
      <rect x="22.5" y="54" width="19" height="2.6" rx="1.3" fill={brassDark} />
      </svg>
    </span>
  );
}
