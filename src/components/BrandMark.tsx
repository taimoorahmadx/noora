import { usePlanner } from '../context/PlannerContext';

interface BrandMarkProps {
  size?: number;
}

/**
 * Noora crescent + olive branch brand mark.
 * Uses transparent PNG exports matched to light & dark theme tokens.
 */
export function BrandMark({ size = 32 }: BrandMarkProps) {
  const { state } = usePlanner();
  const isDark = state.themeMode === 'dark';

  return (
    <img
      src={isDark ? '/logo-dark.png' : '/logo-light.png'}
      alt=""
      aria-hidden="true"
      width={size}
      height={size}
      style={{
        width: size,
        height: size,
        objectFit: 'contain',
        flexShrink: 0,
        display: 'block',
      }}
    />
  );
}
