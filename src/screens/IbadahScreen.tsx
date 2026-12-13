import { useState } from 'react';
import { renderSheet } from '../utils/sheetPortal';
import {
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  Search,
} from 'lucide-react';
import { DuasSheet } from '../components/DuasSheet';
import { FiqhQuickCheckSheet } from '../components/FiqhQuickCheckSheet';
import { SadaqahSheet } from '../components/SadaqahSheet';
import { SurahPickerSheet } from '../components/SurahPickerSheet';
import { useAudio } from '../context/AudioContext';
import { DHIKR_PHRASES, usePlanner } from '../context/PlannerContext';

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

export function IbadahScreen() {
  const {
    state,
    incrementDhikr,
    resetDhikr,
    selectDhikrPhrase,
  } = usePlanner();

  const {
    activeChapter,
    activeTrack,
    isPlaying,
    isLoading,
    audioError,
    isFromQuranFoundation,
    currentTime,
    duration,
    audioPct,
    toggleAudio,
    stepChapter,
    seekTo,
  } = useAudio();

  const activePhrase = DHIKR_PHRASES[state.dhikrPhraseIndex] ?? DHIKR_PHRASES[0];
  const isDark = state.themeMode === 'dark';
  const tileScrim = isDark
    ? 'linear-gradient(to top, rgba(16, 24, 21, 0.88) 0%, rgba(16, 24, 21, 0.36) 38%, rgba(16, 24, 21, 0) 68%)'
    : 'linear-gradient(to top, rgba(239, 233, 222, 0.94) 0%, rgba(239, 233, 222, 0.48) 38%, rgba(239, 233, 222, 0) 68%)';
  const tileBaseBg = isDark ? '#151F1B' : '#EFE9DE';
  const activeCount = state.dhikrCounts[state.dhikrPhraseIndex] ?? 0;
  const hasTarget = activePhrase.target > 0;
  const isComplete = hasTarget && activeCount >= activePhrase.target;

  // Resolve current sub-step for multi-step guided tasbeehs (e.g. Tasbeeh-e-Fatima)
  let stepCount = activeCount;
  let stepTarget = activePhrase.target;
  let displayArabic = activePhrase.arabic;
  let displayMeaning = activePhrase.meaning;

  if (activePhrase.steps && activePhrase.steps.length > 0) {
    let remaining = Math.min(activeCount, activePhrase.target);
    for (let i = 0; i < activePhrase.steps.length; i++) {
      const s = activePhrase.steps[i];
      if (remaining < s.target || i === activePhrase.steps.length - 1) {
        stepCount = Math.min(remaining, s.target);
        stepCount = Math.min(remaining, s.target);
        stepTarget = s.target;
        displayArabic = s.arabic;
        displayMeaning = `${s.label} (${i + 1}/${activePhrase.steps.length}) · ${s.meaning}`;
        break;
      }
      remaining -= s.target;
    }
  }

  const progress = activePhrase.steps
    ? Math.min(1, stepCount / Math.max(1, stepTarget))
    : hasTarget
      ? Math.min(1, activeCount / activePhrase.target)
      : 0;
  const radius = 68;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress);

  const [dhikrOpen, setDhikrOpen] = useState(false);
  const [dhikrMenuOpen, setDhikrMenuOpen] = useState(false);
  const [sadaqahOpen, setSadaqahOpen] = useState(false);
  const [surahPickerOpen, setSurahPickerOpen] = useState(false);
  const [fiqhOpen, setFiqhOpen] = useState(false);
  const [duasOpen, setDuasOpen] = useState(false);
  const [pulseKey, setPulseKey] = useState(0);

  const handleDhikrTap = () => {
    if (isComplete) {
      const nextIdx = (state.dhikrPhraseIndex + 1) % DHIKR_PHRASES.length;
      selectDhikrPhrase(nextIdx);
      return;
    }
    incrementDhikr();
    setPulseKey((k) => k + 1);
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      const nextCount = activeCount + 1;
      const isMilestone =
        nextCount === 33 || nextCount === 100 || (hasTarget && nextCount >= activePhrase.target);
      navigator.vibrate(isMilestone ? [18, 40, 22] : 10);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* Top Row: 2 Square Bento Cards — Dhikr & Charity */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        {/* Dhikr Bento Tile */}
        <button
          type="button"
          className="card"
          onClick={() => setDhikrOpen(true)}
          style={{
            aspectRatio: '1 / 1',
            padding: 14,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'flex-end',
            alignItems: 'flex-start',
            textAlign: 'left',
            position: 'relative',
            overflow: 'hidden',
            background: tileBaseBg,
          }}
        >
          <img
            src={isDark ? '/worship/dark-dhikr.jpg' : '/worship/light-dhikr.jpg'}
            alt=""
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'center 42%',
              transform: 'translateY(6%) scale(1.32)',
              transformOrigin: '52% 44%',
              pointerEvents: 'none',
            }}
          />
          <span
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: 0,
              background: tileScrim,
              pointerEvents: 'none',
            }}
          />
          <div className="serif-title" style={{ position: 'relative', zIndex: 1, fontSize: 19, color: 'var(--fg)', lineHeight: 1.15 }}>
            Dhikr
          </div>
        </button>

        {/* Duas Bento Tile */}
        <button
          type="button"
          className="card"
          onClick={() => setDuasOpen(true)}
          style={{
            aspectRatio: '1 / 1',
            padding: 14,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'flex-end',
            alignItems: 'flex-start',
            textAlign: 'left',
            position: 'relative',
            overflow: 'hidden',
            background: tileBaseBg,
          }}
        >
          <img
            src={isDark ? '/worship/dark-duas.jpg' : '/worship/light-duas.jpg'}
            alt=""
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'center 28%',
              transform: 'translateY(3%) scale(1.52)',
              transformOrigin: '50% 18%',
              pointerEvents: 'none',
            }}
          />
          <span
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: 0,
              background: tileScrim,
              pointerEvents: 'none',
            }}
          />
          <div className="serif-title" style={{ position: 'relative', zIndex: 1, fontSize: 19, color: 'var(--fg)', lineHeight: 1.15 }}>
            Duas
          </div>
        </button>
      </div>

      {/* Middle Row: Full-Width Quran Audio Player */}
      <section className="card-warm" style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: '13px 16px' }}>
        {/* Top row: Quran label + Search button spaced cleanly */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span className="eyebrow" style={{ color: 'var(--amber-text)' }}>
            Quran
          </span>
          <button
            type="button"
            onClick={() => setSurahPickerOpen(true)}
            title="Search all 114 Surahs"
            aria-label="Search all 114 Surahs"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              padding: '4px 9px',
              borderRadius: 999,
              border: '1px solid var(--border)',
              background: 'var(--card)',
              color: 'var(--muted-fg)',
              fontSize: 11,
              fontWeight: 500,
            }}
          >
            <Search size={11} />
            <span>Search</span>
          </button>
        </div>

        {/* Subtle inset divider (doesn't touch card edges) */}
        <div style={{ height: 1, background: 'var(--border-subtle)', margin: '0 4px' }} />

        {/* Track info + Play/Pause on the right */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="serif-title" style={{ fontSize: 16.5, lineHeight: 1.2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {activeTrack.title}
            </div>
            <div style={{ fontSize: 11.5, color: audioError ? 'var(--danger)' : 'var(--muted-fg)', marginTop: 2 }}>
              {audioError
                ? 'Stream unavailable — tap play to retry'
                : isFromQuranFoundation
                  ? `${activeTrack.reciter} · Quran Foundation`
                  : activeTrack.reciter}
            </div>
          </div>

          <button
            type="button"
            onClick={toggleAudio}
            aria-label={isPlaying ? 'Pause recitation' : 'Play recitation'}
            style={{
              width: 44,
              height: 44,
              borderRadius: '50%',
              background: 'var(--primary)',
              color: 'var(--primary-fg)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            {isLoading ? (
              <Loader2 size={18} className="spin" />
            ) : isPlaying ? (
              <Pause size={18} />
            ) : (
              <Play size={18} style={{ marginLeft: 2 }} />
            )}
          </button>
        </div>

        {/* Timeline below info */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
          <input
            type="range"
            className="audio-seek"
            min={0}
            max={duration || 1}
            step={1}
            value={Math.min(currentTime, duration || 1)}
            onChange={(e) => seekTo(Number(e.target.value))}
            aria-label="Seek recitation"
            style={{
              background: `linear-gradient(to right, var(--primary) ${audioPct}%, var(--card) ${audioPct}%)`,
            }}
          />

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 10.5, color: 'var(--muted-fg)', fontVariantNumeric: 'tabular-nums' }}>
              {formatTime(currentTime)} / {duration > 0 ? formatTime(duration) : '--:--'}
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <button
                type="button"
                onClick={() => stepChapter(-1)}
                aria-label="Previous Surah"
                style={{ padding: 2, color: 'var(--muted-fg)', display: 'inline-flex' }}
              >
                <ChevronLeft size={15} />
              </button>
              <button
                type="button"
                onClick={() => setSurahPickerOpen(true)}
                style={{ fontSize: 10.5, color: 'var(--muted-fg)', fontVariantNumeric: 'tabular-nums' }}
                title="Browse all 114 Surahs"
              >
                {activeChapter.id}/114
              </button>
              <button
                type="button"
                onClick={() => stepChapter(1)}
                aria-label="Next Surah"
                style={{ padding: 2, color: 'var(--muted-fg)', display: 'inline-flex' }}
              >
                <ChevronRight size={15} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom Row: 2 Compact Action Tiles — Duas & Ask Qaf */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        {/* Sadaqah Bento Tile */}
        <button
          type="button"
          className="card"
          onClick={() => setSadaqahOpen(true)}
          style={{
            aspectRatio: '1 / 1',
            padding: 14,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'flex-end',
            alignItems: 'flex-start',
            textAlign: 'left',
            position: 'relative',
            overflow: 'hidden',
            background: tileBaseBg,
          }}
        >
          <img
            src={isDark ? '/worship/dark-sadaqah.jpg' : '/worship/light-sadaqah.jpg'}
            alt=""
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'center 48%',
              transform: 'scale(1.42)',
              transformOrigin: '50% 48%',
              pointerEvents: 'none',
            }}
          />
          <span
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: 0,
              background: tileScrim,
              pointerEvents: 'none',
            }}
          />
          <div className="serif-title" style={{ position: 'relative', zIndex: 1, fontSize: 19, color: 'var(--fg)', lineHeight: 1.15 }}>
            Sadaqah
          </div>
        </button>

        <button
          type="button"
          className="card"
          onClick={() => setFiqhOpen(true)}
          style={{
            aspectRatio: '1 / 1',
            padding: 14,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'flex-end',
            alignItems: 'flex-start',
            textAlign: 'left',
            position: 'relative',
            overflow: 'hidden',
            background: tileBaseBg,
          }}
        >
          <img
            src={isDark ? '/worship/dark-qaf.jpg' : '/worship/light-qaf.jpg'}
            alt=""
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'center 56%',
              transform: 'scale(1.06)',
              transformOrigin: '52% 48%',
              pointerEvents: 'none',
            }}
          />
          <span
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: 0,
              background: tileScrim,
              pointerEvents: 'none',
            }}
          />
          <div className="serif-title" style={{ position: 'relative', zIndex: 1, fontSize: 19, color: 'var(--fg)', lineHeight: 1.15 }}>
            Ask Qaf
          </div>
        </button>
      </div>

      {/* Full Tap-Anywhere Dhikr Sheet */}
      {dhikrOpen &&
        renderSheet(
          <div
            className="modal-backdrop"
            onClick={() => {
              setDhikrMenuOpen(false);
              setDhikrOpen(false);
            }}
            role="dialog"
            aria-modal="true"
          >
            <div
              className="modal-sheet"
              onClick={(e) => e.stopPropagation()}
              style={{ alignItems: 'center', position: 'relative' }}
            >
              <div className="sheet-art-wash" aria-hidden="true">
                <img
                  src={isDark ? '/worship/dark-dhikr.jpg' : '/worship/light-dhikr.jpg'}
                  alt=""
                  style={{ objectPosition: 'center 38%' }}
                />
              </div>
              <div className="sheet-grabber" aria-hidden="true" />
              <div style={{ position: 'relative', zIndex: 2, width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <div style={{ position: 'relative', minWidth: 0, flex: 1 }}>
                  <button
                    type="button"
                    onClick={() => setDhikrMenuOpen((open) => !open)}
                    aria-expanded={dhikrMenuOpen}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 5,
                      maxWidth: '100%',
                      padding: '4px 6px 4px 2px',
                      borderRadius: 10,
                      color: 'var(--fg)',
                    }}
                  >
                    <span className="serif-title" style={{ fontSize: 'clamp(15.5px, 4.5vw, 18px)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {activePhrase.label}
                    </span>
                    <ChevronDown
                      size={16}
                      color="var(--muted-fg)"
                      style={{
                        flexShrink: 0,
                        transform: dhikrMenuOpen ? 'rotate(180deg)' : 'none',
                        transition: 'transform 160ms ease',
                      }}
                    />
                  </button>

                  {dhikrMenuOpen && (
                    <div
                      style={{
                        position: 'absolute',
                        top: 'calc(100% + 6px)',
                        left: 0,
                        width: 248,
                        zIndex: 30,
                        borderRadius: 16,
                        border: '1px solid var(--border)',
                        background: 'var(--card)',
                        boxShadow: '0 14px 36px rgba(0, 0, 0, 0.24)',
                        padding: 6,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 2,
                      }}
                    >
                      {DHIKR_PHRASES.map((phrase, idx) => {
                        const active = idx === state.dhikrPhraseIndex;
                        const count = state.dhikrCounts[idx] ?? 0;
                        return (
                          <button
                            key={phrase.id}
                            type="button"
                            onClick={() => {
                              selectDhikrPhrase(idx);
                              setDhikrMenuOpen(false);
                            }}
                            style={{
                              width: '100%',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: 8,
                              padding: '9px 10px',
                              borderRadius: 10,
                              textAlign: 'left',
                              background: active ? 'var(--primary-soft)' : 'transparent',
                              color: active ? 'var(--primary)' : 'var(--fg)',
                            }}
                          >
                            <span style={{ fontSize: 12.5, fontWeight: active ? 600 : 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {phrase.label}
                            </span>
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                              <span style={{ fontSize: 11, color: 'var(--muted-fg)', fontVariantNumeric: 'tabular-nums' }}>
                                {phrase.target > 0 ? `${count}/${phrase.target}` : count}
                              </span>
                              {active && <Check size={13} color="var(--primary)" strokeWidth={2.5} />}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                  <button
                    type="button"
                    className="icon-btn"
                    style={{ width: 32, height: 32, borderRadius: 10 }}
                    onClick={resetDhikr}
                    aria-label="Reset current dhikr count"
                    title="Reset"
                  >
                    <RotateCcw size={14} />
                  </button>
                  <button
                    type="button"
                    className="btn-ghost"
                    style={{ height: 32, padding: '0 12px' }}
                    onClick={() => {
                      setDhikrMenuOpen(false);
                      setDhikrOpen(false);
                    }}
                  >
                    Done
                  </button>
                </div>
              </div>

              {/* Full-Width Tap-Anywhere Zone (ring + sides + below) */}
              <div
                onClick={() => {
                  if (dhikrMenuOpen) {
                    setDhikrMenuOpen(false);
                    return;
                  }
                  handleDhikrTap();
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleDhikrTap();
                  }
                }}
                aria-label={`Tap anywhere to count ${activePhrase.label}`}
                style={{
                  position: 'relative',
                  zIndex: 1,
                  width: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 14,
                  padding: '8px 0 8px',
                  cursor: 'pointer',
                  userSelect: 'none',
                  WebkitTapHighlightColor: 'transparent',
                }}
              >
                {displayArabic.length > 32 && (
                  <p
                    className="arabic-text"
                    style={{
                      fontSize: 20,
                      lineHeight: 1.8,
                      textAlign: 'center',
                      padding: '4px 10px 0',
                      maxWidth: 340,
                      width: '100%',
                    }}
                  >
                    {displayArabic}
                  </p>
                )}

                <div
                  key={pulseKey}
                  className={`dhikr-ring-btn ${pulseKey > 0 ? 'pulse' : ''}`}
                  style={{
                    pointerEvents: 'none',
                    background: isComplete
                      ? 'radial-gradient(circle, rgba(216,165,108,0.16) 0%, rgba(216,165,108,0.03) 60%, transparent 74%)'
                      : isDark
                        ? 'radial-gradient(circle, rgba(127,165,142,0.14) 0%, rgba(127,165,142,0.02) 60%, transparent 74%)'
                        : 'radial-gradient(circle, rgba(63,94,78,0.09) 0%, rgba(63,94,78,0.02) 60%, transparent 74%)',
                  }}
                >
                <svg
                  width={190}
                  height={190}
                  viewBox="0 0 168 168"
                  style={{ position: 'absolute', inset: 0, transform: 'rotate(-90deg)' }}
                >
                  <circle
                    cx="84"
                    cy="84"
                    r={radius}
                    fill="none"
                    stroke="var(--muted)"
                    strokeWidth="6"
                  />
                  {/* 33 evenly spaced tasbih bead dots around the ring */}
                  <circle
                    cx="84"
                    cy="84"
                    r={radius + 10}
                    fill="none"
                    stroke={isComplete ? 'var(--amber)' : 'var(--primary)'}
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeDasharray={`0.01 ${(2 * Math.PI * (radius + 10)) / 33 - 0.01}`}
                    opacity={0.48}
                  />
                  <circle
                    cx="84"
                    cy="84"
                    r={radius}
                    fill="none"
                    stroke={isComplete ? 'var(--amber)' : 'var(--primary)'}
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={dashOffset}
                    style={{ transition: 'stroke-dashoffset 200ms cubic-bezier(0.22, 1, 0.36, 1), stroke 250ms ease' }}
                  />
                </svg>
                {displayArabic.length <= 32 && (
                  <span
                    className="arabic-text"
                    style={{
                      fontSize: 22,
                      lineHeight: 1.25,
                      maxWidth: 148,
                      textAlign: 'center',
                    }}
                  >
                    {displayArabic}
                  </span>
                )}
                {isComplete ? (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: 4, gap: 2 }}>
                    <CheckCircle2 size={22} color="var(--amber)" />
                    <span style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--amber-text)' }}>
                      Complete · Next
                    </span>
                  </div>
                ) : (
                  <>
                    <span className="serif-title" style={{ fontSize: 30, marginTop: 2, fontVariantNumeric: 'tabular-nums' }}>
                      {activePhrase.steps ? stepCount : activeCount}
                      {hasTarget && (
                        <span style={{ fontSize: 14, color: 'var(--muted-fg)', fontWeight: 400 }}>
                          /{activePhrase.steps ? stepTarget : activePhrase.target}
                        </span>
                      )}
                    </span>
                    <span className="eyebrow" style={{ fontSize: 9.5, marginTop: 1 }}>
                      {activePhrase.steps ? `Total ${activeCount}/${activePhrase.target}` : 'Tap anywhere'}
                    </span>
                  </>
                )}
                </div>

                <p style={{ fontSize: 12, color: 'var(--muted-fg)', textAlign: 'center', maxWidth: 290 }}>
                  {displayMeaning}
                </p>
              </div>
            </div>
          </div>
        )}

      <SadaqahSheet open={sadaqahOpen} onClose={() => setSadaqahOpen(false)} />
      <SurahPickerSheet open={surahPickerOpen} onClose={() => setSurahPickerOpen(false)} />
      <DuasSheet open={duasOpen} onClose={() => setDuasOpen(false)} />
      <FiqhQuickCheckSheet open={fiqhOpen} onClose={() => setFiqhOpen(false)} />
    </div>
  );
}
