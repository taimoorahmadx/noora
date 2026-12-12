export type QadaCadence = 'mon_thu' | 'shawwal' | 'ayyam_al_beed' | 'sprint';

export interface CadenceOption {
  id: QadaCadence;
  label: string;
  description: string;
}

export const CADENCE_OPTIONS: CadenceOption[] = [
  {
    id: 'mon_thu',
    label: 'Mon & Thu',
    description: 'Sunnah twice-weekly rhythm',
  },
  {
    id: 'shawwal',
    label: '6 Shawwal',
    description: 'Pair with the 6 days of Shawwal',
  },
  {
    id: 'ayyam_al_beed',
    label: 'Ayyam al-Beed',
    description: '13th, 14th & 15th of lunar months',
  },
  {
    id: 'sprint',
    label: 'Sprint',
    description: 'Consecutive days after Eid',
  },
];

export interface CycleConfig {
  enabled: boolean;
  lastExemptStart: string; // YYYY-MM-DD
  cycleLength: number; // e.g. 28
  exemptDays: number; // e.g. 6
}

export interface ScheduledQadaDate {
  date: Date;
  dateKey: string; // YYYY-MM-DD
  dayOfMonth: number;
  monthIndex: number; // 0-based relative to base calendar month
  label: string;
  kind: 'qada' | 'shawwal';
}

export const RAMADAN_1448_START_DATE = '2027-02-08';
export const DEFAULT_QADA_START_DATE = '2027-03-11';
export const DEFAULT_EID_DATE = '2027-03-10';

export function getRamadanDayDate(ramadanDay: number): Date {
  const start = parseLocalDate(RAMADAN_1448_START_DATE, RAMADAN_1448_START_DATE);
  const d = new Date(start.getTime());
  d.setDate(d.getDate() + (ramadanDay - 1));
  return d;
}

export const DEFAULT_CYCLE_CONFIG: CycleConfig = {
  enabled: true,
  lastExemptStart: '2027-02-20',
  cycleLength: 28,
  exemptDays: 6,
};

/**
 * Finds the start day (1..30) of the most recent contiguous 'exempt' streak
 * up to currentDay so Ramadan calendar taps can auto-sync cycle prediction.
 */
export function detectLatestExemptStartDay(
  days: Record<number, string>,
  maxDay: number = 30
): number | null {
  let latestEnd: number | null = null;
  for (let d = Math.min(30, maxDay); d >= 1; d--) {
    if (days[d] === 'exempt') {
      latestEnd = d;
      break;
    }
  }
  if (latestEnd === null) return null;
  let start = latestEnd;
  while (start > 1 && days[start - 1] === 'exempt') {
    start -= 1;
  }
  return start;
}

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const SHORT_MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

const SHORT_DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function pad2(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

export function toDateKey(d: Date): string {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

export function parseLocalDate(dateStr: string, fallback = DEFAULT_QADA_START_DATE): Date {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
  if (!match) {
    return parseLocalDate(fallback, DEFAULT_QADA_START_DATE);
  }
  const y = Number(match[1]);
  const m = Number(match[2]) - 1;
  const d = Number(match[3]);
  return new Date(y, m, d);
}

export function formatShortDate(d: Date): string {
  return `${SHORT_DAYS[d.getDay()]}, ${SHORT_MONTHS[d.getMonth()]} ${d.getDate()}`;
}

export function getMonthLabel(year: number, month: number): string {
  return `${MONTH_NAMES[month]} ${year}`;
}

function daysBetween(a: Date, b: Date): number {
  const utcA = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
  const utcB = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
  return Math.floor((utcB - utcA) / 86400000);
}

export function isPredictedExemptDate(date: Date, cycle?: CycleConfig): boolean {
  if (!cycle || !cycle.enabled) return false;
  const start = parseLocalDate(cycle.lastExemptStart, DEFAULT_CYCLE_CONFIG.lastExemptStart);
  const diff = daysBetween(start, date);
  if (diff < 0) return false;
  const len = Math.max(21, Math.min(40, cycle.cycleLength || 28));
  const dur = Math.max(3, Math.min(12, cycle.exemptDays || 6));
  const mod = diff % len;
  return mod >= 0 && mod < dur;
}

export function isEidDate(date: Date): boolean {
  return toDateKey(date) === DEFAULT_EID_DATE;
}

export function generateQadaSchedule(
  daysOwed: number,
  cadence: QadaCadence,
  startDateStr: string = DEFAULT_QADA_START_DATE,
  cycle?: CycleConfig
): ScheduledQadaDate[] {
  const count = Math.max(0, Math.min(daysOwed, 30));
  if (count === 0) return [];

  const startDate = parseLocalDate(startDateStr, DEFAULT_QADA_START_DATE);
  const baseYear = startDate.getFullYear();
  const baseMonth = startDate.getMonth();
  const results: ScheduledQadaDate[] = [];
  const maxIterations = 400;

  const canFast = (d: Date) => !isEidDate(d) && !isPredictedExemptDate(d, cycle);

  const pushDate = (d: Date, kind: 'qada' | 'shawwal' = 'qada') => {
    results.push({
      date: new Date(d.getTime()),
      dateKey: toDateKey(d),
      dayOfMonth: d.getDate(),
      monthIndex: (d.getFullYear() - baseYear) * 12 + (d.getMonth() - baseMonth),
      label: formatShortDate(d),
      kind,
    });
  };

  if (cadence === 'mon_thu') {
    const cursor = new Date(startDate.getTime());
    let steps = 0;
    while (results.length < count && steps < maxIterations) {
      const dow = cursor.getDay();
      if ((dow === 1 || dow === 4) && canFast(cursor)) {
        pushDate(cursor, 'qada');
      }
      cursor.setDate(cursor.getDate() + 1);
      steps += 1;
    }
  } else if (cadence === 'shawwal') {
    // Smart sequence: Qada fasts FIRST, then 6 Shawwal fasts immediately after
    const cursor = new Date(startDate.getTime());
    let qadaAdded = 0;
    let shawwalAdded = 0;
    let steps = 0;
    while (qadaAdded < count && steps < maxIterations) {
      if (canFast(cursor)) {
        pushDate(cursor, 'qada');
        qadaAdded += 1;
      }
      cursor.setDate(cursor.getDate() + 1);
      steps += 1;
    }
    while (shawwalAdded < 6 && steps < maxIterations) {
      if (canFast(cursor)) {
        pushDate(cursor, 'shawwal');
        shawwalAdded += 1;
      }
      cursor.setDate(cursor.getDate() + 1);
      steps += 1;
    }
  } else if (cadence === 'ayyam_al_beed') {
    let monthOffset = 0;
    let safety = 0;
    while (results.length < count && safety < 24) {
      for (const dayNum of [13, 14, 15]) {
        if (results.length >= count) break;
        const d = new Date(baseYear, baseMonth + monthOffset, dayNum);
        if (d >= startDate && canFast(d)) {
          pushDate(d, 'qada');
        }
      }
      monthOffset += 1;
      safety += 1;
    }
  } else {
    const cursor = new Date(startDate.getTime());
    let steps = 0;
    while (results.length < count && steps < maxIterations) {
      if (canFast(cursor)) {
        pushDate(cursor, 'qada');
      }
      cursor.setDate(cursor.getDate() + 1);
      steps += 1;
    }
  }

  return results;
}

function toIcsDate(d: Date): string {
  return `${d.getFullYear()}${pad2(d.getMonth() + 1)}${pad2(d.getDate())}`;
}

export function generateIcsContent(
  schedule: ScheduledQadaDate[],
  cadence: QadaCadence,
  cycleEnabled = false
): string {
  const cadenceLabel =
    CADENCE_OPTIONS.find((c) => c.id === cadence)?.label ?? 'Planned';
  const now = new Date();
  const dtStamp = `${toIcsDate(now)}T060000Z`;

  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Noora//Qada Auto-Scheduler//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:Noora — Qada Fasts',
  ];

  const qadaTotal = schedule.filter((s) => s.kind === 'qada').length;
  const shawwalTotal = schedule.filter((s) => s.kind === 'shawwal').length;
  let qadaSeen = 0;
  let shawwalSeen = 0;

  schedule.forEach((item, idx) => {
    const startStr = toIcsDate(item.date);
    const nextDay = new Date(item.date.getTime());
    nextDay.setDate(nextDay.getDate() + 1);
    const endStr = toIcsDate(nextDay);
    const uid = `noora-qada-${startStr}-${idx + 1}@noora.app`;
    let summary: string;
    let description: string;
    const cycleNote = cycleEnabled ? ' Cycle-aware schedule.' : '';
    if (item.kind === 'shawwal') {
      shawwalSeen += 1;
      summary = `Shawwal Voluntary Fast (${shawwalSeen} of ${shawwalTotal})`;
      description = `6 days of Shawwal (scheduled after Qada fasts).${cycleNote} Set your intention before Fajr.`;
    } else {
      qadaSeen += 1;
      summary = `Qada Make-Up Fast (${qadaSeen} of ${qadaTotal})`;
      description = `Scheduled Qada make-up fast (${cadenceLabel} cadence).${cycleNote} Set your intention before Fajr.`;
    }

    lines.push(
      'BEGIN:VEVENT',
      `UID:${uid}`,
      `DTSTAMP:${dtStamp}`,
      `DTSTART;VALUE=DATE:${startStr}`,
      `DTEND;VALUE=DATE:${endStr}`,
      `SUMMARY:${summary}`,
      `DESCRIPTION:${description}`,
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      'DESCRIPTION:Reminder for tomorrow',
      'TRIGGER:-PT12H',
      'END:VALARM',
      'END:VEVENT'
    );
  });

  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}
