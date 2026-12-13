import { useMemo, useState } from 'react';
import { CalendarPlus, Check, ChevronLeft, ChevronRight, Minus, Moon, Plus, SlidersHorizontal } from 'lucide-react';
import { LanternMascot } from '../components/LanternMascot';
import { usePlanner } from '../context/PlannerContext';
import { renderSheet } from '../utils/sheetPortal';
import {
  CADENCE_OPTIONS,
  generateIcsContent,
  generateQadaSchedule,
  getMonthLabel,
  isEidDate,
  isPredictedExemptDate,
  parseLocalDate,
} from '../../utils/qadaScheduler';

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

const SHORT_PACE_HINT: Record<string, string> = {
  mon_thu: '2× weekly',
  shawwal: 'Pairs with Sunnah fast',
  ayyam_al_beed: '13–15 lunar',
  sprint: 'Back-to-back',
};

export function QadaScreen() {
  const {
    state,
    totalQadaOwed,
    setQadaCadence,
    setQadaStartDate,
    updateCycleConfig,
    adjustPastYearBacklog,
  } = usePlanner();

  const [exportNotice, setExportNotice] = useState<string | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [monthOffset, setMonthOffset] = useState(0);
  const isDark = state.themeMode === 'dark';

  const startDate = useMemo(
    () => parseLocalDate(state.qadaStartDate),
    [state.qadaStartDate]
  );

  const viewDate = useMemo(
    () => new Date(startDate.getFullYear(), startDate.getMonth() + monthOffset, 1),
    [startDate, monthOffset]
  );

  const calYear = viewDate.getFullYear();
  const calMonth = viewDate.getMonth();
  const monthLabel = getMonthLabel(calYear, calMonth);
  const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
  const firstWeekday = new Date(calYear, calMonth, 1).getDay();

  const schedule = useMemo(
    () =>
      generateQadaSchedule(
        totalQadaOwed,
        state.qadaCadence,
        state.qadaStartDate,
        state.cycleConfig
      ),
    [totalQadaOwed, state.qadaCadence, state.qadaStartDate, state.cycleConfig]
  );

  const visibleDayKinds = useMemo(() => {
    const map = new Map<number, 'qada' | 'shawwal'>();
    schedule.forEach((item) => {
      if (item.monthIndex === monthOffset) map.set(item.dayOfMonth, item.kind);
    });
    return map;
  }, [schedule, monthOffset]);

  const finishDateLabel = useMemo(() => {
    if (schedule.length === 0) return 'All caught up';
    const last = schedule[schedule.length - 1];
    if (state.qadaCadence === 'shawwal') {
      return `Qada first, then 6 Shawwal · Finish ${last.label}`;
    }
    return `Finish ${last.label}`;
  }, [schedule, state.qadaCadence]);

  const calendarCells = useMemo(() => {
    const blanks: (number | null)[] = Array.from({ length: firstWeekday }, () => null);
    const days: (number | null)[] = Array.from({ length: daysInMonth }, (_, i) => i + 1);
    return [...blanks, ...days];
  }, [firstWeekday, daysInMonth]);

  const handleExportIcs = () => {
    if (schedule.length === 0) {
      setExportNotice('No days owed right now.');
      return;
    }
    const ics = generateIcsContent(
      schedule,
      state.qadaCadence,
      state.cycleConfig.enabled
    );
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'noora-qada.ics';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setExportNotice(`Downloaded ${schedule.length} days (.ics)`);
  };

  const dayWord = totalQadaOwed === 1 ? 'Qada Fast' : 'Qada Fasts';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Hero Summary */}
      <section className="card-warm" style={{ display: 'flex', alignItems: 'center', gap: 11, padding: '13px 14px' }}>
        <LanternMascot state="qada" size={44} isDark={isDark} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="serif-title" style={{ fontSize: 'clamp(19px, 5.4vw, 23px)', lineHeight: 1.12, whiteSpace: 'nowrap' }}>
            {totalQadaOwed} {dayWord}
          </div>
          <p style={{ fontSize: 11.5, color: 'var(--amber-text)', fontWeight: 600, marginTop: 3, whiteSpace: 'nowrap' }}>
            {finishDateLabel}
          </p>
        </div>

        {/* Compact Past-Year Backlog Stepper */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4, flexShrink: 0 }}>
          <span style={{ fontSize: 10.5, color: 'var(--muted-fg)', whiteSpace: 'nowrap' }}>Past backlog</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <button
              type="button"
              className="icon-btn"
              style={{ width: 28, height: 28, borderRadius: 8 }}
              onClick={() => adjustPastYearBacklog(-1)}
              aria-label="Decrease backlog"
            >
              <Minus size={12} />
            </button>
            <span style={{ fontWeight: 700, fontSize: 13, minWidth: 16, textAlign: 'center' }}>
              {state.pastYearBacklog}
            </span>
            <button
              type="button"
              className="icon-btn"
              style={{ width: 28, height: 28, borderRadius: 8 }}
              onClick={() => adjustPastYearBacklog(1)}
              aria-label="Increase backlog"
            >
              <Plus size={12} />
            </button>
          </div>
        </div>
      </section>

      {/* Tight 2x2 Pace Selector */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
        {CADENCE_OPTIONS.map((opt) => {
          const active = state.qadaCadence === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => setQadaCadence(opt.id)}
              style={{
                padding: '11px 12px',
                borderRadius: 14,
                textAlign: 'left',
                border: `1.5px solid ${active ? 'var(--primary)' : 'var(--border)'}`,
                background: active ? 'var(--primary-soft)' : 'var(--card)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                height: '100%',
              }}
            >
              <div
                style={{
                  fontWeight: 600,
                  fontSize: 13,
                  color: active ? 'var(--primary)' : 'var(--fg)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 6,
                }}
              >
                <span>{opt.label}</span>
                {active && <Check size={14} strokeWidth={2.5} color="var(--primary)" style={{ flexShrink: 0 }} />}
              </div>
              <div style={{ fontSize: 11, color: 'var(--muted-fg)', marginTop: 2 }}>
                {SHORT_PACE_HINT[opt.id] ?? opt.description}
              </div>
            </button>
          );
        })}
      </div>

      {/* Dynamic Calendar Preview */}
      <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: '14px 14px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
          {/* Row 1: Centered month switcher */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <button
              type="button"
              onClick={() => setMonthOffset((m) => Math.max(0, m - 1))}
              disabled={monthOffset === 0}
              aria-label="Previous month"
              style={{
                width: 28,
                height: 28,
                borderRadius: 8,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--fg)',
                opacity: monthOffset === 0 ? 0.3 : 0.85,
                cursor: monthOffset === 0 ? 'default' : 'pointer',
              }}
            >
              <ChevronLeft size={16} />
            </button>
            <h3 className="serif-title" style={{ fontSize: 16.5, whiteSpace: 'nowrap' }}>
              {monthLabel}
            </h3>
            <button
              type="button"
              onClick={() => setMonthOffset((m) => Math.min(11, m + 1))}
              disabled={monthOffset >= 11}
              aria-label="Next month"
              style={{
                width: 28,
                height: 28,
                borderRadius: 8,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--fg)',
                opacity: monthOffset >= 11 ? 0.3 : 0.85,
                cursor: monthOffset >= 11 ? 'default' : 'pointer',
              }}
            >
              <ChevronRight size={16} />
            </button>
          </div>

          {/* Row 2: Equal-width action buttons, never wrap */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <button
              type="button"
              onClick={handleExportIcs}
              disabled={schedule.length === 0}
              title="Add scheduled fasts to Apple, Google or Outlook Calendar"
              style={{
                height: 34,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
                padding: '0 10px',
                borderRadius: 10,
                background: 'var(--primary)',
                color: 'var(--primary-fg)',
                fontSize: 11.5,
                fontWeight: 600,
                whiteSpace: 'nowrap',
                opacity: schedule.length === 0 ? 0.45 : 1,
                cursor: schedule.length === 0 ? 'not-allowed' : 'pointer',
              }}
            >
              <CalendarPlus size={13} />
              <span>Add to Cal</span>
            </button>

            <button
              type="button"
              className="btn-ghost"
              onClick={() => setSettingsOpen(true)}
              style={{
                height: 34,
                justifyContent: 'center',
                padding: '0 10px',
                fontSize: 11.5,
                whiteSpace: 'nowrap',
                borderColor: state.cycleConfig.enabled ? 'var(--amber)' : 'var(--border)',
                color: state.cycleConfig.enabled ? 'var(--amber-text)' : 'var(--fg)',
                background: state.cycleConfig.enabled ? 'var(--amber-soft)' : 'var(--card)',
              }}
            >
              <SlidersHorizontal size={13} />
              <span>{state.cycleConfig.enabled ? 'Edit Cycle' : 'Set Cycle'}</span>
            </button>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4, textAlign: 'center' }}>
          {WEEKDAYS.map((w, i) => (
            <span key={i} style={{ fontSize: 10.5, fontWeight: 600, color: 'var(--muted-fg)', paddingBottom: 1 }}>
              {w}
            </span>
          ))}
          {calendarCells.map((dayNum, idx) => {
            if (dayNum === null) {
              return <div key={`b-${idx}`} />;
            }
            const cellDate = new Date(calYear, calMonth, dayNum);
            const isEid = isEidDate(cellDate);
            const dayKind = visibleDayKinds.get(dayNum);
            const isPlanned = dayKind === 'qada';
            const isShawwal = dayKind === 'shawwal';
            const isPredExempt =
              !dayKind && !isEid && isPredictedExemptDate(cellDate, state.cycleConfig);

            return (
              <div
                key={dayNum}
                style={{
                  height: 42,
                  borderRadius: 10,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 12,
                  lineHeight: 1.05,
                  fontWeight: dayKind || isEid ? 700 : 500,
                  background: isPlanned
                    ? 'var(--primary)'
                    : isShawwal
                      ? 'var(--primary-soft)'
                      : isEid
                        ? isDark
                          ? 'rgba(244, 198, 92, 0.2)'
                          : '#FFF2C6'
                        : isPredExempt
                          ? 'var(--amber-soft)'
                          : 'var(--muted)',
                  color: isPlanned
                    ? 'var(--primary-fg)'
                    : isShawwal
                      ? 'var(--primary)'
                      : isEid
                        ? isDark
                          ? '#FDE07D'
                          : '#8A5A00'
                        : isPredExempt
                          ? 'var(--amber-text)'
                          : 'var(--muted-fg)',
                  border: isPlanned
                    ? '1px solid var(--primary)'
                    : isShawwal
                      ? '1px dashed var(--primary)'
                      : isEid
                        ? isDark
                          ? '1.5px solid #EBC154'
                          : '1.5px solid #DFA928'
                        : isPredExempt
                          ? '1px dashed var(--amber)'
                          : '1px solid transparent',
                }}
                title={
                  isEid
                    ? 'Eid al-Fitr'
                    : isShawwal
                      ? '6 Days of Shawwal (after Qada)'
                      : isPredExempt
                        ? 'Predicted exempt day (auto-skipped)'
                        : undefined
                }
              >
                <span>{dayNum}</span>
                {isEid && (
                  <span style={{ fontSize: 8.5, fontWeight: 700, letterSpacing: '0.02em', marginTop: 1 }}>
                    Eid
                  </span>
                )}
                {isPredExempt && <Moon size={8} style={{ marginTop: 1 }} />}
              </div>
            );
          })}
        </div>

        <div className="legend-row" style={{ justifyContent: 'center', gap: 16, paddingTop: 2 }}>
          <span>
            <span className="legend-dot" style={{ background: 'var(--primary)' }} />
            Qada Fast
          </span>
          {state.qadaCadence === 'shawwal' && (
            <span>
              <span
                className="legend-dot"
                style={{
                  background: 'var(--primary-soft)',
                  border: '1px dashed var(--primary)',
                }}
              />
              6 Shawwal
            </span>
          )}
          {state.cycleConfig.enabled && (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <Moon size={10} color="var(--amber-text)" />
              Exempt
            </span>
          )}
        </div>
      </section>

      {exportNotice && (
        <p style={{ fontSize: 12, textAlign: 'center', color: 'var(--primary)', fontWeight: 500 }}>
          {exportNotice}
        </p>
      )}

      {/* Plan Options Modal Sheet */}
      {settingsOpen &&
        renderSheet(
          <div
            className="modal-backdrop"
            onClick={() => setSettingsOpen(false)}
            role="dialog"
            aria-modal="true"
          >
            <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 className="serif-title" style={{ fontSize: 18 }}>
                Schedule Options
              </h3>
              <button
                type="button"
                className="btn-ghost"
                onClick={() => setSettingsOpen(false)}
              >
                Done
              </button>
            </div>

            <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 12.5 }}>
              <span style={{ fontWeight: 600 }}>Start fasting from</span>
              <input
                type="date"
                className="input-field"
                value={state.qadaStartDate}
                onChange={(e) => {
                  if (e.target.value) setQadaStartDate(e.target.value);
                }}
              />
            </label>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '12px 14px',
                borderRadius: 14,
                background: 'var(--muted)',
                border: '1px solid var(--border)',
              }}
            >
              <div>
                <div style={{ fontSize: 13, fontWeight: 600 }}>Skip predicted exempt days</div>
                <div style={{ fontSize: 11, color: 'var(--muted-fg)' }}>
                  Auto-dodge your expected cycle window
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  updateCycleConfig({ enabled: !state.cycleConfig.enabled })
                }
                aria-pressed={state.cycleConfig.enabled}
                style={{
                  width: 44,
                  height: 26,
                  borderRadius: 999,
                  padding: 3,
                  background: state.cycleConfig.enabled ? 'var(--primary)' : 'var(--border)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: state.cycleConfig.enabled ? 'flex-end' : 'flex-start',
                  transition: 'background 150ms ease',
                }}
              >
                <span
                  style={{
                    width: 20,
                    height: 20,
                    borderRadius: '50%',
                    background: 'var(--card)',
                  }}
                />
              </button>
            </div>

            {state.cycleConfig.enabled && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <label style={{ display: 'flex', flexDirection: 'column', gap: 5, fontSize: 12.5 }}>
                  <span style={{ fontWeight: 600 }}>Last exempt start date</span>
                  <input
                    type="date"
                    className="input-field"
                    value={state.cycleConfig.lastExemptStart}
                    onChange={(e) => {
                      if (e.target.value) {
                        updateCycleConfig({ lastExemptStart: e.target.value });
                      }
                    }}
                  />
                </label>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <label style={{ display: 'flex', flexDirection: 'column', gap: 5, fontSize: 12.5 }}>
                    <span style={{ fontWeight: 600 }}>Cycle length (days)</span>
                    <input
                      type="number"
                      min={21}
                      max={40}
                      className="input-field"
                      value={state.cycleConfig.cycleLength}
                      onChange={(e) =>
                        updateCycleConfig({ cycleLength: Number(e.target.value) || 28 })
                      }
                    />
                  </label>
                  <label style={{ display: 'flex', flexDirection: 'column', gap: 5, fontSize: 12.5 }}>
                    <span style={{ fontWeight: 600 }}>Exempt days</span>
                    <input
                      type="number"
                      min={3}
                      max={12}
                      className="input-field"
                      value={state.cycleConfig.exemptDays}
                      onChange={(e) =>
                        updateCycleConfig({ exemptDays: Number(e.target.value) || 6 })
                      }
                    />
                  </label>
                </div>
              </div>
            )}
            </div>
          </div>
        )}
    </div>
  );
}
