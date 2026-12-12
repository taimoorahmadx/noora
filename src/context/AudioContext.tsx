import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  ChaptersResponse,
  fetchAllChapters,
  fetchQuranFoundationChapterAudio,
  QuranChapter,
} from '../services/partnerApis';

export interface ActiveTrack {
  chapterNumber: number;
  title: string;
  nameArabic: string;
  translatedName: string;
  reciter: string;
  urls: string[];
}

const DEFAULT_CHAPTER: QuranChapter = {
  id: 55,
  nameSimple: 'Ar-Rahman',
  nameArabic: 'الرحمن',
  translatedName: 'The Beneficent',
  versesCount: 78,
};

function pad3(n: number): string {
  if (n < 10) return `00${n}`;
  if (n < 100) return `0${n}`;
  return `${n}`;
}

function buildTrack(chapter: QuranChapter): ActiveTrack {
  return {
    chapterNumber: chapter.id,
    title: `Surah ${chapter.nameSimple}`,
    nameArabic: chapter.nameArabic,
    translatedName: chapter.translatedName,
    reciter: 'Mishary Alafasy',
    urls: [
      `https://cdn.islamic.network/quran/audio-surah/128/ar.alafasy/${chapter.id}.mp3`,
      `https://server8.mp3quran.net/afs/${pad3(chapter.id)}.mp3`,
    ],
  };
}

interface AudioContextValue {
  chapters: QuranChapter[];
  chaptersSource: ChaptersResponse['source'];
  activeChapter: QuranChapter;
  activeTrack: ActiveTrack;
  isPlaying: boolean;
  isLoading: boolean;
  audioError: boolean;
  isFromQuranFoundation: boolean;
  hasStarted: boolean;
  currentTime: number;
  duration: number;
  audioPct: number;
  toggleAudio: () => void;
  selectChapter: (chapterId: number, autoPlay?: boolean) => void;
  stepChapter: (delta: number) => void;
  seekTo: (seconds: number) => void;
  dismissMiniPlayer: () => void;
}

const AudioContext = createContext<AudioContextValue | null>(null);

export function AudioProvider({ children }: { children: React.ReactNode }) {
  const [chapters, setChapters] = useState<QuranChapter[]>([DEFAULT_CHAPTER]);
  const [chaptersSource, setChaptersSource] =
    useState<ChaptersResponse['source']>('fallback');
  const [activeChapterId, setActiveChapterId] = useState<number>(55);
  const [sourceIndex, setSourceIndex] = useState(0);
  const [qfUrl, setQfUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [audioError, setAudioError] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const shouldAutoPlayRef = useRef(false);

  // Load all 114 Surahs once on mount (Quran Foundation API first, public fallback second)
  useEffect(() => {
    let cancelled = false;
    fetchAllChapters().then((res) => {
      if (cancelled || res.chapters.length === 0) return;
      setChapters(res.chapters);
      setChaptersSource(res.source);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const activeChapter = useMemo(
    () => chapters.find((c) => c.id === activeChapterId) ?? DEFAULT_CHAPTER,
    [chapters, activeChapterId]
  );

  const activeTrack = useMemo(() => buildTrack(activeChapter), [activeChapter]);
  const activeUrls = useMemo(
    () => (qfUrl ? [qfUrl, ...activeTrack.urls] : activeTrack.urls),
    [qfUrl, activeTrack.urls]
  );
  const activeUrl = activeUrls[sourceIndex] ?? activeUrls[0];

  // Resolve official Quran Foundation chapter audio via /api/quran-audio when configured on server
  useEffect(() => {
    let cancelled = false;
    setQfUrl(null);
    fetchQuranFoundationChapterAudio(activeChapter.id).then((url) => {
      if (!cancelled && url) {
        setQfUrl(url);
        setSourceIndex(0);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [activeChapter.id]);

  useEffect(() => {
    const audio = new Audio(activeUrl);
    audio.preload = 'metadata';
    audioRef.current = audio;
    setCurrentTime(0);
    setDuration(0);
    setAudioError(false);

    const onTime = () => setCurrentTime(audio.currentTime);
    const onMeta = () => {
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        setDuration(audio.duration);
      }
    };
    const onWaiting = () => setIsLoading(true);
    const onPlaying = () => {
      setIsLoading(false);
      setIsPlaying(true);
      setHasStarted(true);
      setAudioError(false);
    };
    const onCanPlay = () => setIsLoading(false);
    const onPause = () => setIsPlaying(false);
    const onEnded = () => {
      setIsPlaying(false);
      setIsLoading(false);
    };
    const onError = () => {
      if (sourceIndex + 1 < activeUrls.length) {
        setSourceIndex((prev) => prev + 1);
        return;
      }
      setIsLoading(false);
      setIsPlaying(false);
      setAudioError(true);
    };

    audio.addEventListener('timeupdate', onTime);
    audio.addEventListener('loadedmetadata', onMeta);
    audio.addEventListener('waiting', onWaiting);
    audio.addEventListener('playing', onPlaying);
    audio.addEventListener('canplay', onCanPlay);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('ended', onEnded);
    audio.addEventListener('error', onError);

    if (shouldAutoPlayRef.current) {
      setIsLoading(true);
      audio.play().catch(() => {
        setIsLoading(false);
        setIsPlaying(false);
      });
    }

    return () => {
      audio.pause();
      audio.removeEventListener('timeupdate', onTime);
      audio.removeEventListener('loadedmetadata', onMeta);
      audio.removeEventListener('waiting', onWaiting);
      audio.removeEventListener('playing', onPlaying);
      audio.removeEventListener('canplay', onCanPlay);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('ended', onEnded);
      audio.removeEventListener('error', onError);
    };
  }, [activeUrl, activeUrls.length, sourceIndex]);

  const toggleAudio = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      shouldAutoPlayRef.current = false;
      audio.pause();
      setIsPlaying(false);
    } else {
      if (audioError) setSourceIndex(0);
      shouldAutoPlayRef.current = true;
      setIsLoading(true);
      setAudioError(false);
      setHasStarted(true);
      audio
        .play()
        .then(() => {
          setIsLoading(false);
          setIsPlaying(true);
        })
        .catch(() => {
          if (sourceIndex + 1 < activeUrls.length) {
            setSourceIndex((prev) => prev + 1);
            return;
          }
          setIsLoading(false);
          setIsPlaying(false);
          setAudioError(true);
        });
    }
  }, [isPlaying, audioError, sourceIndex, activeUrls.length]);

  const selectChapter = useCallback((chapterId: number, autoPlay = true) => {
    shouldAutoPlayRef.current = autoPlay;
    setSourceIndex(0);
    setActiveChapterId(chapterId);
    if (autoPlay) setHasStarted(true);
  }, []);

  const stepChapter = useCallback(
    (delta: number) => {
      const next = ((activeChapterId - 1 + delta + 114) % 114) + 1;
      selectChapter(next, isPlaying);
    },
    [activeChapterId, isPlaying, selectChapter]
  );

  const seekTo = useCallback((seconds: number) => {
    setCurrentTime(seconds);
    if (audioRef.current) {
      audioRef.current.currentTime = seconds;
    }
  }, []);

  const dismissMiniPlayer = useCallback(() => {
    shouldAutoPlayRef.current = false;
    if (audioRef.current) {
      audioRef.current.pause();
    }
    setIsPlaying(false);
    setHasStarted(false);
  }, []);

  const audioPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <AudioContext.Provider
      value={{
        chapters,
        chaptersSource,
        activeChapter,
        activeTrack,
        isPlaying,
        isLoading,
        audioError,
        isFromQuranFoundation: Boolean(qfUrl),
        hasStarted,
        currentTime,
        duration,
        audioPct,
        toggleAudio,
        selectChapter,
        stepChapter,
        seekTo,
        dismissMiniPlayer,
      }}
    >
      {children}
    </AudioContext.Provider>
  );
}

export function useAudio() {
  const ctx = useContext(AudioContext);
  if (!ctx) {
    throw new Error('useAudio must be used inside AudioProvider');
  }
  return ctx;
}
