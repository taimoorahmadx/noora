import { useMemo } from 'react';
import { DayStatus, usePlanner } from '../context/PlannerContext';

interface SanctuaryMascotProps {
  mood: DayStatus;
  isDark?: boolean;
}

function computeGrowth(
  continuityStreak: number,
  fastedCount: number,
  dhikrCounts: number[],
  hasReflection: boolean,
  sadaqahMeals: number,
  qadrDoneCount: number,
  customDuasCount: number
): { score: number; stageLabel: string } {
  const streakPts = Math.min(30, continuityStreak * 2);
  const fastPts = Math.min(30, fastedCount * 2);
  const dhikrTotal = dhikrCounts.reduce((sum, n) => sum + n, 0);
  const dhikrPts = Math.min(12, Math.floor(dhikrTotal / 8));
  const reflectionPts = hasReflection ? 6 : 0;
  const sadaqahPts = Math.min(10, sadaqahMeals * 2);
  const qadrPts = Math.min(12, qadrDoneCount * 3 + customDuasCount * 2);

  const score = Math.min(
    100,
    Math.max(8, streakPts + fastPts + dhikrPts + reflectionPts + sadaqahPts + qadrPts)
  );

  if (score >= 82) return { score, stageLabel: 'Full Olive Tree' };
  if (score >= 60) return { score, stageLabel: 'Blossoming' };
  if (score >= 38) return { score, stageLabel: 'Leafy Branch' };
  if (score >= 18) return { score, stageLabel: 'Young Sapling' };
  return { score, stageLabel: 'Seed & Sprout' };
}

export function SanctuaryMascot({ mood, isDark = false }: SanctuaryMascotProps) {
  const { state, continuityStreak, fastedCount } = usePlanner();

  const normalizedMood: 'fasting' | 'exempt' | 'travel_illness' =
    mood === 'exempt' ? 'exempt' : mood === 'travel_illness' ? 'travel_illness' : 'fasting';

  const qadrDoneCount = useMemo(
    () =>
      Object.values(state.qadrChecklist).reduce(
        (sum, nightMap) => sum + Object.values(nightMap).filter(Boolean).length,
        0
      ),
    [state.qadrChecklist]
  );

  const growth = useMemo(
    () =>
      computeGrowth(
        continuityStreak,
        fastedCount,
        state.dhikrCounts,
        state.quranReflection.trim().length > 0,
        state.sadaqahMealsGiven,
        qadrDoneCount,
        state.customQadrDuas.length
      ),
    [
      continuityStreak,
      fastedCount,
      state.dhikrCounts,
      state.quranReflection,
      state.sadaqahMealsGiven,
      qadrDoneCount,
      state.customQadrDuas.length,
    ]
  );

  const stage: 1 | 2 | 3 = growth.score >= 82 ? 3 : growth.score >= 38 ? 2 : 1;

  const artSrc = isDark
    ? stage === 1
      ? '/sanctuary/dark-stage1.jpg'
      : stage === 2
        ? '/sanctuary/dark-stage2.jpg'
        : '/sanctuary/dark-fasting.jpg'
    : stage === 1
      ? '/sanctuary/light-stage1.jpg'
      : stage === 2
        ? '/sanctuary/light-stage2.jpg'
        : '/sanctuary/light-fasting.jpg';

  const allStageSrcs = isDark
    ? [
        { s: 1 as const, src: '/sanctuary/dark-stage1.jpg' },
        { s: 2 as const, src: '/sanctuary/dark-stage2.jpg' },
        { s: 3 as const, src: '/sanctuary/dark-fasting.jpg' },
      ]
    : [
        { s: 1 as const, src: '/sanctuary/light-stage1.jpg' },
        { s: 2 as const, src: '/sanctuary/light-stage2.jpg' },
        { s: 3 as const, src: '/sanctuary/light-fasting.jpg' },
      ];

  const fadeTo = isDark
    ? normalizedMood === 'exempt'
      ? '#151916'
      : normalizedMood === 'travel_illness'
        ? '#131B20'
        : '#131C18'
    : normalizedMood === 'exempt'
      ? '#F4EAE0'
      : normalizedMood === 'travel_illness'
        ? '#F2ECE3'
        : '#F4ECE0';

  return (
    <div
      className="sanctuary-scene"
      style={{
        width: '100%',
        position: 'relative',
        overflow: 'hidden',
        background: fadeTo,
      }}
    >
      {/* Preloaded cross-fading stage layers with gentle living breath */}
      {allStageSrcs.map(({ s, src }) => {
        const active = s === stage;
        return (
          <img
            key={src}
            src={src}
            alt={active ? 'Watercolor olive tree with glowing lantern, crescent moon, and sleeping cat' : ''}
            aria-hidden={!active}
            draggable={false}
            className={active ? 'sanctuary-art-live' : undefined}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'center bottom',
              display: 'block',
              opacity: active ? 1 : 0,
              transition: 'opacity 650ms cubic-bezier(0.22, 1, 0.36, 1)',
              pointerEvents: 'none',
            }}
          />
        );
      })}

      {/* Live warm lantern halo flicker (aligned over the brass lantern) */}
      <div
        aria-hidden="true"
        className="sanctuary-lantern-glow"
        style={{
          position: 'absolute',
          left: stage === 1 ? '58%' : '60%',
          bottom: '34%',
          width: 72,
          height: 72,
          transform: 'translate(-50%, 50%)',
          borderRadius: '50%',
          background: isDark
            ? 'radial-gradient(circle, rgba(255, 204, 112, 0.36) 0%, rgba(255, 178, 72, 0.12) 45%, rgba(0, 0, 0, 0) 72%)'
            : 'radial-gradient(circle, rgba(255, 210, 120, 0.28) 0%, rgba(255, 185, 85, 0.08) 48%, rgba(0, 0, 0, 0) 75%)',
          pointerEvents: 'none',
          transition: 'left 650ms ease, bottom 650ms ease',
        }}
      />

      {/* Live floating golden fireflies / pollen motes */}
      <div aria-hidden="true" style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
        <span className="sanctuary-mote m1" data-dark={isDark ? '1' : '0'} />
        <span className="sanctuary-mote m2" data-dark={isDark ? '1' : '0'} />
        <span className="sanctuary-mote m3" data-dark={isDark ? '1' : '0'} />
        <span className="sanctuary-mote m4" data-dark={isDark ? '1' : '0'} />
        <span className="sanctuary-mote m5" data-dark={isDark ? '1' : '0'} />
      </div>

      {/* Subtle bottom fade into hero card */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          background: `linear-gradient(180deg, rgba(0,0,0,0) 80%, ${fadeTo} 100%)`,
          pointerEvents: 'none',
        }}
      />

      {/* Minimal translucent growth pill */}
      <span
        data-stage={stage}
        data-src={artSrc}
        style={{
          position: 'absolute',
          bottom: 10,
          left: 12,
          padding: '3px 8px',
          borderRadius: 999,
          background: isDark ? 'rgba(13, 20, 17, 0.62)' : 'rgba(255, 255, 255, 0.78)',
          backdropFilter: 'blur(8px)',
          WebkitBackdropFilter: 'blur(8px)',
          border: '1px solid var(--border-subtle)',
          fontSize: 9.5,
          fontWeight: 700,
          letterSpacing: '0.07em',
          textTransform: 'uppercase',
          color: isDark ? '#EAE3D6' : '#3F5E4E',
        }}
      >
        {growth.stageLabel} · {growth.score}%
      </span>
    </div>
  );
}
