import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  CycleConfig,
  DEFAULT_CYCLE_CONFIG,
  DEFAULT_QADA_START_DATE,
  detectLatestExemptStartDay,
  getRamadanDayDate,
  QadaCadence,
  toDateKey,
} from '../../utils/qadaScheduler';

export type DayStatus = 'fasted' | 'exempt' | 'travel_illness' | 'missed' | 'upcoming';
export type ThemeMode = 'light' | 'dark';
export type AppTab = 'continuity' | 'ibadah' | 'qada';

export interface DhikrStep {
  label: string;
  arabic: string;
  meaning: string;
  target: number;
}

export interface DhikrPhrase {
  id: string;
  label: string;
  arabic: string;
  meaning: string;
  target: number; // total count (0 = unlimited free counter)
  steps?: DhikrStep[];
}

const TAHLIL_ARABIC =
  'لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ';

export const DHIKR_PHRASES: DhikrPhrase[] = [
  {
    id: 'free',
    label: 'Normal Tasbeeh',
    arabic: 'ذِكْر',
    meaning: 'Open tasbeeh · no limit',
    target: 0,
  },
  {
    id: 'tasbeeh_fatima',
    label: 'Tasbeeh-e-Fatima',
    arabic: 'سُبْحَانَ اللَّهِ',
    meaning: '33× SubhanAllah · 33× Alhamdulillah · 34× Allahu Akbar (Bukhari 6318, Muslim 2727)',
    target: 100,
    steps: [
      { label: 'SubhanAllah', arabic: 'سُبْحَانَ اللَّهِ', meaning: 'Glory be to Allah', target: 33 },
      { label: 'Alhamdulillah', arabic: 'الْحَمْدُ لِلَّهِ', meaning: 'All praise is due to Allah', target: 33 },
      { label: 'Allahu Akbar', arabic: 'اللَّهُ أَكْبَرُ', meaning: 'Allah is the Greatest', target: 34 },
    ],
  },
  {
    id: 'after_salah',
    label: 'After-Salah',
    arabic: 'سُبْحَانَ اللَّهِ',
    meaning: '33 · 33 · 33 + 1× Tahlil completion (Sahih Muslim 597)',
    target: 100,
    steps: [
      { label: 'SubhanAllah', arabic: 'سُبْحَانَ اللَّهِ', meaning: 'Glory be to Allah', target: 33 },
      { label: 'Alhamdulillah', arabic: 'الْحَمْدُ لِلَّهِ', meaning: 'All praise is due to Allah', target: 33 },
      { label: 'Allahu Akbar', arabic: 'اللَّهُ أَكْبَرُ', meaning: 'Allah is the Greatest', target: 33 },
      { label: 'Tahlil', arabic: TAHLIL_ARABIC, meaning: 'None has the right to be worshipped but Allah alone…', target: 1 },
    ],
  },
  {
    id: 'bihamdihi',
    label: 'SubhanAllahi wa bihamdihi',
    arabic: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ',
    meaning: 'Glory and praise be to Allah (Sahih Muslim 2692)',
    target: 100,
  },
  {
    id: 'tahlil',
    label: 'Daily Tahlil',
    arabic: TAHLIL_ARABIC,
    meaning: '100× daily protection & reward (Bukhari 6403, Muslim 2691)',
    target: 100,
  },
  {
    id: 'istighfar',
    label: 'Istighfar',
    arabic: 'أَسْتَغْفِرُ اللَّهَ',
    meaning: 'I seek forgiveness from Allah',
    target: 100,
  },
  {
    id: 'salawat',
    label: 'Salawat',
    arabic: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ',
    meaning: 'Send blessings upon the Prophet ﷺ',
    target: 100,
  },
];

export const QADR_ODD_NIGHTS = [21, 23, 25, 27, 29] as const;

export interface CustomQadrDua {
  id: string;
  text: string;
  made: boolean;
}

export interface PersistedPlannerState {
  themeMode: ThemeMode;
  currentDay: number;
  days: Record<number, DayStatus>;
  pastYearBacklog: number;
  dhikrPhraseIndex: number;
  dhikrCounts: number[];
  quranReflection: string;
  sadaqahMealsGiven: number;
  selectedQadrNight: number;
  qadrChecklist: Record<number, Record<string, boolean>>;
  customQadrDuas: CustomQadrDua[];
  qadaCadence: QadaCadence;
  qadaStartDate: string;
  cycleConfig: CycleConfig;
  cycleAutoSync: boolean;
}

const STORAGE_KEY = 'muslima_planner_pwa_v1';

function buildSeededDays(): Record<number, DayStatus> {
  const days: Record<number, DayStatus> = {};
  for (let d = 1; d <= 30; d++) {
    if (d === 4) {
      days[d] = 'missed';
    } else if (d === 7) {
      days[d] = 'travel_illness';
    } else if (d === 13) {
      days[d] = 'exempt';
    } else if (d <= 12) {
      days[d] = 'fasted';
    } else {
      days[d] = 'upcoming';
    }
  }
  return days;
}

function buildFreshDays(): Record<number, DayStatus> {
  const days: Record<number, DayStatus> = {};
  for (let d = 1; d <= 30; d++) {
    days[d] = 'upcoming';
  }
  return days;
}

function buildDefaultState(): PersistedPlannerState {
  return {
    themeMode: 'dark',
    currentDay: 13,
    days: buildSeededDays(),
    pastYearBacklog: 0,
    dhikrPhraseIndex: 0,
    dhikrCounts: [12, ...Array.from({ length: DHIKR_PHRASES.length - 1 }, () => 0)],
    quranReflection: '',
    sadaqahMealsGiven: 0,
    selectedQadrNight: 27,
    qadrChecklist: {
      27: { istighfar: true },
    },
    customQadrDuas: [
      { id: 'dua-1', text: 'Accept my fasting, worship & protect my family with afiyah', made: false },
    ],
    qadaCadence: 'mon_thu',
    qadaStartDate: DEFAULT_QADA_START_DATE,
    cycleConfig: { ...DEFAULT_CYCLE_CONFIG },
    cycleAutoSync: true,
  };
}

function loadInitialState(): PersistedPlannerState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return buildDefaultState();
    const parsed = JSON.parse(raw) as Partial<PersistedPlannerState>;
    const defaults = buildDefaultState();
    const mergedDays = parsed.days ?? defaults.days;
    const mergedCurrentDay = parsed.currentDay ?? defaults.currentDay;
    const mergedAutoSync = parsed.cycleAutoSync ?? true;
    const mergedCycleConfig = parsed.cycleConfig
      ? {
          ...DEFAULT_CYCLE_CONFIG,
          ...parsed.cycleConfig,
          lastExemptStart:
            parsed.cycleConfig.lastExemptStart === '2026-03-13'
              ? DEFAULT_CYCLE_CONFIG.lastExemptStart
              : parsed.cycleConfig.lastExemptStart,
        }
      : defaults.cycleConfig;

    return {
      ...defaults,
      ...parsed,
      days: mergedDays,
      currentDay: mergedCurrentDay,
      dhikrCounts: Array.isArray(parsed.dhikrCounts)
        ? DHIKR_PHRASES.map((_, idx) => Number(parsed.dhikrCounts?.[idx] ?? 0))
        : defaults.dhikrCounts,
      qadrChecklist: parsed.qadrChecklist ?? defaults.qadrChecklist,
      customQadrDuas: Array.isArray(parsed.customQadrDuas)
        ? parsed.customQadrDuas
        : defaults.customQadrDuas,
      qadaStartDate:
        !parsed.qadaStartDate || parsed.qadaStartDate === '2026-04-02'
          ? defaults.qadaStartDate
          : parsed.qadaStartDate,
      cycleAutoSync: mergedAutoSync,
      cycleConfig:
        parsed.cycleAutoSync === undefined
          ? syncCycleConfigFromDays(
              mergedDays,
              mergedCurrentDay,
              mergedCycleConfig,
              true
            )
          : mergedCycleConfig,
    };
  } catch {
    return buildDefaultState();
  }
}

interface PlannerContextValue {
  state: PersistedPlannerState;
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
  continuityStreak: number;
  fastedCount: number;
  ramadanQadaCount: number;
  totalQadaOwed: number;
  isExemptToday: boolean;
  toggleTheme: () => void;
  cycleDayStatus: (day: number) => void;
  setDayStatus: (day: number, status: DayStatus) => void;
  setCurrentDay: (day: number) => void;
  toggleTodayExempt: () => void;
  incrementDhikr: () => void;
  resetDhikr: () => void;
  selectDhikrPhrase: (index: number) => void;
  setQuranReflection: (text: string) => void;
  recordSadaqahMeal: (meals: number) => void;
  setSelectedQadrNight: (night: number) => void;
  toggleQadrItem: (night: number, itemId: string) => void;
  addCustomQadrDua: (text: string) => void;
  toggleCustomQadrDua: (id: string) => void;
  removeCustomQadrDua: (id: string) => void;
  setQadaCadence: (cadence: QadaCadence) => void;
  setQadaStartDate: (dateStr: string) => void;
  updateCycleConfig: (patch: Partial<CycleConfig>) => void;
  adjustPastYearBacklog: (delta: number) => void;
  resetToDemo: () => void;
  resetFreshDayOne: () => void;
}

const PlannerContext = createContext<PlannerContextValue | null>(null);

const STATUS_CYCLE: DayStatus[] = ['fasted', 'exempt', 'travel_illness', 'missed', 'upcoming'];

function syncCycleConfigFromDays(
  days: Record<number, DayStatus>,
  currentDay: number,
  prevConfig: CycleConfig,
  autoSync: boolean
): CycleConfig {
  if (!autoSync) return prevConfig;
  const startDay = detectLatestExemptStartDay(days, currentDay);
  if (startDay === null) {
    return { ...prevConfig, enabled: false };
  }
  return {
    ...prevConfig,
    enabled: true,
    lastExemptStart: toDateKey(getRamadanDayDate(startDay)),
  };
}

export function PlannerProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedPlannerState>(loadInitialState);
  const [activeTab, setActiveTab] = useState<AppTab>('continuity');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.themeMode);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute(
        'content',
        state.themeMode === 'dark' ? '#0E1512' : '#FAF7F2'
      );
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const isExemptToday =
    state.days[state.currentDay] === 'exempt' ||
    state.days[state.currentDay] === 'travel_illness';

  const continuityStreak = useMemo(() => {
    let streak = 0;
    for (let d = state.currentDay; d >= 1; d--) {
      const s = state.days[d];
      if (s === 'fasted' || s === 'exempt' || s === 'travel_illness') {
        streak += 1;
      } else {
        break;
      }
    }
    return streak;
  }, [state.days, state.currentDay]);

  const fastedCount = useMemo(
    () =>
      Object.entries(state.days).filter(
        ([d, s]) => Number(d) <= state.currentDay && s === 'fasted'
      ).length,
    [state.days, state.currentDay]
  );

  const ramadanQadaCount = useMemo(
    () =>
      Object.entries(state.days).filter(
        ([d, s]) =>
          Number(d) <= state.currentDay &&
          (s === 'exempt' || s === 'travel_illness' || s === 'missed')
      ).length,
    [state.days, state.currentDay]
  );

  const totalQadaOwed = ramadanQadaCount + state.pastYearBacklog;

  const toggleTheme = useCallback(() => {
    setState((prev) => ({
      ...prev,
      themeMode: prev.themeMode === 'light' ? 'dark' : 'light',
    }));
  }, []);

  const cycleDayStatus = useCallback((day: number) => {
    setState((prev) => {
      const current = prev.days[day] ?? 'upcoming';
      const next =
        STATUS_CYCLE[(STATUS_CYCLE.indexOf(current) + 1) % STATUS_CYCLE.length];
      const nextDays = { ...prev.days, [day]: next };
      return {
        ...prev,
        days: nextDays,
        cycleConfig: syncCycleConfigFromDays(
          nextDays,
          prev.currentDay,
          prev.cycleConfig,
          prev.cycleAutoSync
        ),
      };
    });
  }, []);

  const setDayStatus = useCallback((day: number, status: DayStatus) => {
    setState((prev) => {
      if (day > prev.currentDay) return prev;
      const nextDays = { ...prev.days, [day]: status };
      return {
        ...prev,
        days: nextDays,
        cycleConfig: syncCycleConfigFromDays(
          nextDays,
          prev.currentDay,
          prev.cycleConfig,
          prev.cycleAutoSync
        ),
      };
    });
  }, []);

  const setCurrentDay = useCallback((day: number) => {
    const clamped = Math.max(1, Math.min(30, day));
    setState((prev) => ({
      ...prev,
      currentDay: clamped,
      cycleConfig: syncCycleConfigFromDays(
        prev.days,
        clamped,
        prev.cycleConfig,
        prev.cycleAutoSync
      ),
    }));
  }, []);

  const toggleTodayExempt = useCallback(() => {
    setState((prev) => {
      const cur = prev.days[prev.currentDay];
      const next: DayStatus =
        cur === 'exempt' || cur === 'travel_illness' ? 'fasted' : 'exempt';
      const nextDays = { ...prev.days, [prev.currentDay]: next };
      return {
        ...prev,
        days: nextDays,
        cycleConfig: syncCycleConfigFromDays(
          nextDays,
          prev.currentDay,
          prev.cycleConfig,
          prev.cycleAutoSync
        ),
      };
    });
  }, []);

  const incrementDhikr = useCallback(() => {
    setState((prev) => {
      const idx = prev.dhikrPhraseIndex;
      const target = DHIKR_PHRASES[idx]?.target ?? 0;
      const counts = DHIKR_PHRASES.map((_, i) => prev.dhikrCounts[i] ?? 0);
      if (target > 0) {
        counts[idx] = counts[idx] >= target ? 0 : counts[idx] + 1;
      } else {
        counts[idx] = counts[idx] + 1;
      }
      return { ...prev, dhikrCounts: counts };
    });
  }, []);

  const resetDhikr = useCallback(() => {
    setState((prev) => {
      const counts = DHIKR_PHRASES.map((_, i) => prev.dhikrCounts[i] ?? 0);
      counts[prev.dhikrPhraseIndex] = 0;
      return { ...prev, dhikrCounts: counts };
    });
  }, []);

  const selectDhikrPhrase = useCallback((index: number) => {
    setState((prev) => ({ ...prev, dhikrPhraseIndex: index }));
  }, []);

  const setQuranReflection = useCallback((text: string) => {
    setState((prev) => ({ ...prev, quranReflection: text }));
  }, []);

  const recordSadaqahMeal = useCallback((meals: number) => {
    setState((prev) => ({
      ...prev,
      sadaqahMealsGiven: prev.sadaqahMealsGiven + meals,
    }));
  }, []);

  const setSelectedQadrNight = useCallback((night: number) => {
    setState((prev) => ({ ...prev, selectedQadrNight: night }));
  }, []);

  const toggleQadrItem = useCallback((night: number, itemId: string) => {
    setState((prev) => {
      const nightMap = prev.qadrChecklist[night] ?? {};
      return {
        ...prev,
        qadrChecklist: {
          ...prev.qadrChecklist,
          [night]: {
            ...nightMap,
            [itemId]: !nightMap[itemId],
          },
        },
      };
    });
  }, []);

  const addCustomQadrDua = useCallback((text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setState((prev) => ({
      ...prev,
      customQadrDuas: [
        { id: `dua-${Date.now()}`, text: trimmed, made: false },
        ...prev.customQadrDuas,
      ],
    }));
  }, []);

  const toggleCustomQadrDua = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      customQadrDuas: prev.customQadrDuas.map((d) =>
        d.id === id ? { ...d, made: !d.made } : d
      ),
    }));
  }, []);

  const removeCustomQadrDua = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      customQadrDuas: prev.customQadrDuas.filter((d) => d.id !== id),
    }));
  }, []);

  const setQadaCadence = useCallback((cadence: QadaCadence) => {
    setState((prev) => ({ ...prev, qadaCadence: cadence }));
  }, []);

  const setQadaStartDate = useCallback((dateStr: string) => {
    setState((prev) => ({ ...prev, qadaStartDate: dateStr }));
  }, []);

  const updateCycleConfig = useCallback((patch: Partial<CycleConfig>) => {
    setState((prev) => ({
      ...prev,
      // Respect explicit manual toggle off, re-enable auto-sync if turned back on
      cycleAutoSync:
        patch.enabled !== undefined ? patch.enabled : prev.cycleAutoSync,
      cycleConfig: { ...prev.cycleConfig, ...patch },
    }));
  }, []);

  const adjustPastYearBacklog = useCallback((delta: number) => {
    setState((prev) => ({
      ...prev,
      pastYearBacklog: Math.max(0, Math.min(30, prev.pastYearBacklog + delta)),
    }));
  }, []);

  const resetToDemo = useCallback(() => {
    setState((prev) => ({
      ...buildDefaultState(),
      themeMode: prev.themeMode,
    }));
  }, []);

  const resetFreshDayOne = useCallback(() => {
    setState((prev) => ({
      ...buildDefaultState(),
      themeMode: prev.themeMode,
      currentDay: 1,
      days: buildFreshDays(),
      dhikrCounts: DHIKR_PHRASES.map(() => 0),
      qadrChecklist: {},
      customQadrDuas: [],
      cycleConfig: { ...DEFAULT_CYCLE_CONFIG, enabled: false },
      cycleAutoSync: true,
    }));
  }, []);

  const value: PlannerContextValue = {
    state,
    activeTab,
    setActiveTab,
    continuityStreak,
    fastedCount,
    ramadanQadaCount,
    totalQadaOwed,
    isExemptToday,
    toggleTheme,
    cycleDayStatus,
    setDayStatus,
    setCurrentDay,
    toggleTodayExempt,
    incrementDhikr,
    resetDhikr,
    selectDhikrPhrase,
    setQuranReflection,
    recordSadaqahMeal,
    setSelectedQadrNight,
    toggleQadrItem,
    addCustomQadrDua,
    toggleCustomQadrDua,
    removeCustomQadrDua,
    setQadaCadence,
    setQadaStartDate,
    updateCycleConfig,
    adjustPastYearBacklog,
    resetToDemo,
    resetFreshDayOne,
  };

  return (
    <PlannerContext.Provider value={value}>{children}</PlannerContext.Provider>
  );
}

export function usePlanner() {
  const ctx = useContext(PlannerContext);
  if (!ctx) {
    throw new Error('usePlanner must be used inside PlannerProvider');
  }
  return ctx;
}

