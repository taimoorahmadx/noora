import { useState } from 'react';
import { ArrowRight, Check, Moon, Plane, Share2, X } from 'lucide-react';
import { LanternMascot } from '../components/LanternMascot';
import { SanctuaryMascot } from '../components/SanctuaryMascot';
import { ShareCardSheet } from '../components/ShareCardSheet';
import { DayStatus, usePlanner } from '../context/PlannerContext';
import { getRamadanDayDate, isPredictedExemptDate } from '../../utils/qadaScheduler';
import { renderSheet } from '../utils/sheetPortal';

const RAMADAN_DAYS = Array.from({ length: 30 }, (_, i) => i + 1);

export function ContinuityScreen() {
  const {
    state,
    continuityStreak,
    isExemptToday,
    setDayStatus,
    setActiveTab,
  } = usePlanner();

  const [editingDay, setEditingDay] = useState<number | null>(null);
  const [shareOpen, setShareOpen] = useState(false);
  const isDark = state.themeMode === 'dark';

  const todayStatus = state.days[state.currentDay] ?? 'upcoming';

  const editingStatus = editingDay !== null ? (state.days[editingDay] ?? 'upcoming') : 'upcoming';
  const isEditingToday = editingDay === state.currentDay;

  const statusOptions: { id: DayStatus; label: string; color: string; bg: string; icon: typeof Check }[] = [
    {
      id: 'fasted',
      label: isEditingToday ? 'Fasting' : 'Fasted',
      color: 'var(--primary)',
      bg: 'var(--primary-soft)',
      icon: Check,
    },
    { id: 'exempt', label: 'Exempt', color: 'var(--amber-text)', bg: 'var(--amber-soft)', icon: Moon },
    { id: 'travel_illness', label: 'Travel / Sick', color: 'var(--slate)', bg: 'var(--slate-soft)', icon: Plane },
    { id: 'missed', label: 'Skipped', color: 'var(--danger)', bg: 'rgba(200, 92, 86, 0.14)', icon: X },
  ];

  const handleSelectStatus = (day: number, status: DayStatus) => {
    setDayStatus(day, status);
    setEditingDay(null);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* Editorial Hero (always warm amber sanctuary hue) */}
      <section className="hero-editorial exempt" style={{ display: 'flex', flexDirection: 'column', padding: 0, overflow: 'hidden' }}>
        <SanctuaryMascot mood={todayStatus} isDark={isDark} />

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: '10px 14px 12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <LanternMascot
              state={isExemptToday ? 'exempt' : 'fasting'}
              size={50}
              isDark={isDark}
            />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="eyebrow">
                Ramadan Day {state.currentDay} of 30
              </div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 7, marginTop: 2 }}>
                <span className="display-num" style={{ fontSize: 38, lineHeight: 1 }}>{continuityStreak}</span>
                <span className="serif-title" style={{ fontSize: 16, color: 'var(--fg)' }}>
                  day streak
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShareOpen(true)}
              title="Share Continuity Card"
              aria-label="Share Continuity Card"
              style={{
                width: 34,
                height: 34,
                borderRadius: 11,
                border: '1px solid var(--border)',
                background: 'var(--card)',
                color: 'var(--fg)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Share2 size={15} />
            </button>
          </div>

          <hr className="hairline" />
          <button
            type="button"
            onClick={() => setActiveTab('ibadah')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'flex-start',
              gap: 6,
              alignSelf: 'flex-start',
              fontSize: 12,
              fontWeight: 600,
              color: 'var(--amber-text)',
              whiteSpace: 'nowrap',
            }}
          >
            <span>Today&apos;s worship: Dhikr, Quran, Sadaqah</span>
            <ArrowRight size={14} style={{ flexShrink: 0 }} />
          </button>
        </div>
      </section>

      {/* Primary Focal Card: 30-Day Ramadan Calendar (single place to view & edit days) */}
      <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: '12px 14px' }}>
        <h2 className="serif-title" style={{ fontSize: 17 }}>
          Ramadan Calendar
        </h2>

        <div className="day-grid">
          {RAMADAN_DAYS.map((day) => {
            const isFuture = day > state.currentDay;
            const status = isFuture ? 'upcoming' : (state.days[day] ?? 'upcoming');
            const isPredictedExempt =
              isFuture &&
              state.cycleConfig.enabled &&
              isPredictedExemptDate(getRamadanDayDate(day), state.cycleConfig);
            const isToday = day === state.currentDay;
            return (
              <button
                key={day}
                type="button"
                disabled={isFuture}
                className={`day-cell ${status} ${isToday ? 'today' : ''}`}
                onClick={() => {
                  if (isFuture) return;
                  setEditingDay(day);
                }}
                aria-label={
                  isPredictedExempt
                    ? `Ramadan Day ${day}: predicted exempt`
                    : isFuture
                      ? `Ramadan Day ${day}: upcoming`
                      : `Ramadan Day ${day}: ${status}. Tap to update.`
                }
                style={{
                  position: 'relative',
                  ...(isPredictedExempt
                    ? {
                        background: 'var(--amber-soft)',
                        border: '1px dashed var(--amber)',
                        color: 'var(--amber-text)',
                        opacity: 0.9,
                        cursor: 'default',
                      }
                    : isFuture
                      ? isDark
                        ? { opacity: 0.46, cursor: 'default' }
                        : { opacity: 0.85, color: '#5F6862', borderColor: 'rgba(30, 45, 36, 0.12)', cursor: 'default' }
                      : {}),
                }}
              >
                {isToday && (
                  <span
                    aria-hidden="true"
                    style={{
                      position: 'absolute',
                      top: 5,
                      right: 5,
                      width: 4,
                      height: 4,
                      borderRadius: '50%',
                      background: 'var(--fg)',
                      opacity: 0.85,
                    }}
                  />
                )}
                <span>{day}</span>
                {status === 'fasted' && <Check size={10} strokeWidth={2.75} style={{ marginTop: 1, opacity: 0.9 }} />}
                {(status === 'exempt' || isPredictedExempt) && (
                  <Moon size={10} strokeWidth={2.25} style={{ marginTop: 1, opacity: 0.9 }} />
                )}
                {status === 'travel_illness' && <Plane size={10} strokeWidth={2.25} style={{ marginTop: 1, opacity: 0.9 }} />}
                {status === 'missed' && <X size={10} strokeWidth={2.6} style={{ marginTop: 1, opacity: 0.9 }} />}
              </button>
            );
          })}
        </div>

        <div className="legend-row" style={{ justifyContent: 'center', gap: 16 }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <Check size={11} color="var(--primary)" strokeWidth={2.75} />
            Fasted
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <Moon size={11} color="var(--amber)" strokeWidth={2.25} />
            Exempt
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <Plane size={11} color="var(--slate)" strokeWidth={2.25} />
            Travel
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <X size={11} color="var(--danger)" strokeWidth={2.6} />
            Skipped
          </span>
        </div>
      </section>

      {/* Day Status Mini-Sheet */}
      {editingDay !== null &&
        renderSheet(
          <div
            className="modal-backdrop"
            onClick={() => setEditingDay(null)}
            role="dialog"
            aria-modal="true"
          >
            <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h3 className="serif-title" style={{ fontSize: 18 }}>
                    Ramadan Day {editingDay}
                  </h3>
                  <span style={{ fontSize: 11.5, color: 'var(--muted-fg)' }}>
                    {isEditingToday ? 'Today — choose your status' : 'Update this day'}
                  </span>
                </div>
                <button type="button" className="btn-ghost" onClick={() => setEditingDay(null)}>
                  Close
                </button>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
                {statusOptions.map((opt) => {
                  const Icon = opt.icon;
                  const active = editingStatus === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleSelectStatus(editingDay, opt.id)}
                      style={{
                        padding: '14px 8px',
                        borderRadius: 14,
                        fontSize: 12.5,
                        fontWeight: 600,
                        border: `1.5px solid ${active ? opt.color : 'var(--border)'}`,
                        background: active ? opt.bg : 'var(--card)',
                        color: active ? opt.color : 'var(--fg)',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: 6,
                      }}
                    >
                      <Icon size={17} strokeWidth={2.25} />
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>

              {editingStatus !== 'upcoming' && (
                <button
                  type="button"
                  onClick={() => handleSelectStatus(editingDay, 'upcoming')}
                  style={{
                    alignSelf: 'center',
                    fontSize: 12,
                    color: 'var(--muted-fg)',
                    textDecoration: 'underline',
                    paddingTop: 2,
                  }}
                >
                  Clear Day {editingDay}
                </button>
              )}
            </div>
          </div>
        )}

      <ShareCardSheet open={shareOpen} onClose={() => setShareOpen(false)} />
    </div>
  );
}
