export interface LiveCampaign {
  id: string;
  title: string;
  subtitle: string;
  url: string;
  source: 'launchgood_api' | 'ummah_api' | 'curated';
}

export const FALLBACK_LAUNCHGOOD_CAMPAIGNS: LiveCampaign[] = [
  {
    id: 'curated-iftar',
    title: 'Feed a Fasting Person — Iftar Meals',
    subtitle: 'Verified Ramadan food & iftar campaigns on LaunchGood',
    url: 'https://www.launchgood.com/v4/discover?q=feed+a+fasting+person+iftar',
    source: 'curated',
  },
  {
    id: 'curated-food-pack',
    title: 'Ramadan Food Packs & Family Relief',
    subtitle: 'Browse active global food pack drives on LaunchGood',
    url: 'https://www.launchgood.com/v4/discover?q=ramadan+food+pack',
    source: 'curated',
  },
];

export interface QuranChapter {
  id: number;
  nameSimple: string;
  nameArabic: string;
  translatedName: string;
  versesCount: number;
}

export interface ChaptersResponse {
  source: 'quran_foundation' | 'alquran_cloud' | 'fallback';
  chapters: QuranChapter[];
}

export async function fetchAllChapters(): Promise<ChaptersResponse> {
  // 1) Official Quran Foundation API via Vercel proxy
  try {
    const res = await fetch('/api/chapters');
    if (res.ok) {
      const contentType = res.headers.get('content-type') ?? '';
      if (contentType.includes('application/json')) {
        const data = (await res.json()) as {
          source?: string;
          chapters?: QuranChapter[];
        };
        if (Array.isArray(data.chapters) && data.chapters.length > 0) {
          return {
            source: 'quran_foundation',
            chapters: data.chapters,
          };
        }
      }
    }
  } catch {
    // Fall through to public 114-surah API
  }

  // 2) Live public API fallback (all 114 Surahs — works locally without vercel dev)
  try {
    const res = await fetch('https://api.alquran.cloud/v1/surah');
    if (res.ok) {
      const json = (await res.json()) as {
        data?: Array<{
          number: number;
          englishName: string;
          name: string;
          englishNameTranslation: string;
          numberOfAyahs: number;
        }>;
      };
      if (Array.isArray(json.data) && json.data.length > 0) {
        return {
          source: 'alquran_cloud',
          chapters: json.data.map((s) => ({
            id: s.number,
            nameSimple: s.englishName,
            nameArabic: s.name,
            translatedName: s.englishNameTranslation,
            versesCount: s.numberOfAyahs,
          })),
        };
      }
    }
  } catch {
    // Fall through
  }

  return {
    source: 'fallback',
    chapters: [
      { id: 55, nameSimple: 'Ar-Rahman', nameArabic: 'الرحمن', translatedName: 'The Beneficent', versesCount: 78 },
      { id: 67, nameSimple: 'Al-Mulk', nameArabic: 'الملك', translatedName: 'The Sovereignty', versesCount: 30 },
      { id: 93, nameSimple: 'Ad-Duhaa', nameArabic: 'الضحى', translatedName: 'The Morning Hours', versesCount: 11 },
    ],
  };
}

// Calls Vercel serverless proxy (/api/quran-audio) so secrets stay server-side
export async function fetchQuranFoundationChapterAudio(
  chapterNumber: number
): Promise<string | null> {
  try {
    const res = await fetch(`/api/quran-audio?chapter=${chapterNumber}`);
    if (!res.ok) return null;
    const contentType = res.headers.get('content-type') ?? '';
    if (!contentType.includes('application/json')) return null;
    const data = (await res.json()) as { audioUrl?: string | null };
    return typeof data.audioUrl === 'string' && data.audioUrl.startsWith('http')
      ? data.audioUrl
      : null;
  } catch {
    return null;
  }
}

// Calls Vercel serverless proxy (/api/campaigns); falls back to zero-key public UmmahAPI
export async function fetchLiveLaunchGoodCampaigns(): Promise<LiveCampaign[]> {
  try {
    const res = await fetch('/api/campaigns');
    if (res.ok) {
      const contentType = res.headers.get('content-type') ?? '';
      if (contentType.includes('application/json')) {
        const data = (await res.json()) as { campaigns?: LiveCampaign[] };
        if (Array.isArray(data.campaigns) && data.campaigns.length > 0) {
          return data.campaigns;
        }
      }
    }
  } catch {
    // Fall through to public widget
  }

  try {
    const widgetRes = await fetch(
      'https://ummahapi.com/api/campaign?app=muslima-planner&track=0',
      { headers: { Accept: 'application/json' } }
    );
    if (widgetRes.ok) {
      const data = (await widgetRes.json()) as {
        title?: string;
        description?: string;
        url?: string;
        cta_url?: string;
        link?: string;
      };
      const link = data.url ?? data.cta_url ?? data.link;
      if (data.title && link && link.startsWith('http')) {
        return [
          {
            id: 'ummah-live',
            title: data.title,
            subtitle:
              data.description ?? 'Live featured campaign via LaunchGood',
            url: link,
            source: 'ummah_api',
          },
          FALLBACK_LAUNCHGOOD_CAMPAIGNS[0],
        ];
      }
    }
  } catch {
    // Fall through to curated fallback
  }

  return FALLBACK_LAUNCHGOOD_CAMPAIGNS;
}

export type FiqhTopicId = 'quran_audio' | 'dhikr' | 'qadr' | 'mushaf' | 'qada';

export interface QafPassage {
  id: string;
  bookTitle: string;
  authorName: string;
  excerpt: string;
  source: 'qaf_api' | 'curated';
}

export interface FiqhTopicInfo {
  id: FiqhTopicId;
  question: string;
  verdict: 'Allowed' | 'Permitted (Scholarly View)' | 'Listen / Screen Only' | 'Qada Fasts Only';
  summary: string;
  fallbackPassage: QafPassage;
}

export const FIQH_TOPICS: FiqhTopicInfo[] = [
  {
    id: 'quran_audio',
    question: 'Can I listen to or recite Quran on my period?',
    verdict: 'Allowed',
    summary:
      'Listening to Quran audio is 100% permitted across all schools. Reciting from memory without touching a physical Mushaf is permitted in the Maliki view & by Ibn Taymiyyah for spiritual need.',
    fallbackPassage: {
      id: 'curated-quran-audio',
      bookTitle: 'Al-Mughni (Ibn Qudamah) · Fiqh Consensus',
      authorName: 'Classical Reference',
      excerpt:
        'Listening to Quran recitation and reflecting upon it is unanimously permissible during menstruation. Verbal recitation without touching the Mushaf is permitted in the Maliki school.',
      source: 'curated',
    },
  },
  {
    id: 'dhikr',
    question: 'Do Dhikr, Istighfar & Dua count during my period?',
    verdict: 'Allowed',
    summary:
      'Yes, unconditionally. Tasbih, Istighfar, Salawat, and Dua require no wudu and earn full reward.',
    fallbackPassage: {
      id: 'curated-dhikr',
      bookTitle: 'Al-Majmu (An-Nawawi) & Sahih al-Bukhari',
      authorName: 'Unanimous Scholarly Consensus',
      excerpt:
        'Scholars agree unanimously that a menstruating woman may engage in Tasbih, Tahmid, Takbir, Istighfar, Salawat, and all supplications without restriction.',
      source: 'curated',
    },
  },
  {
    id: 'qadr',
    question: 'How do I catch Laylatul Qadr while exempt?',
    verdict: 'Allowed',
    summary:
      'Stand in heart even without Salah: make the Sunnah Qadr dua, 100× Istighfar, listen to Quran reflection, and give hidden Sadaqah.',
    fallbackPassage: {
      id: 'curated-qadr',
      bookTitle: 'Lataif al-Maarif (Ibn Rajab) · Sahih Hadith',
      authorName: 'Classical Ramadan Reference',
      excerpt:
        'The Prophet (ﷺ) told Aishah during her cycle: "Do everything the pilgrim does except circumambulating the House." Night worship on Laylatul Qadr through dua, dhikr, and charity remains fully open.',
      source: 'curated',
    },
  },
  {
    id: 'mushaf',
    question: 'Can I read Quran on my phone vs. physical Mushaf while exempt?',
    verdict: 'Listen / Screen Only',
    summary:
      'Avoid directly touching a physical Arabic Mushaf (or use a barrier/gloves). Reading on a phone screen or listening to audio is widely permitted.',
    fallbackPassage: {
      id: 'curated-mushaf',
      bookTitle: 'Al-Mawsuah al-Fiqhiyyah · Contemporary Fatawa',
      authorName: 'Four Madhhabs & Digital Ruling',
      excerpt:
        'The four major schools prohibit directly touching the physical Arabic Mushaf without purity. A digital phone display or audio recitation does not carry the ruling of a physical Mushaf.',
      source: 'curated',
    },
  },
  {
    id: 'qada',
    question: 'During my period, do I make up missed prayers or only fasts?',
    verdict: 'Qada Fasts Only',
    summary:
      'Only missed Ramadan fasts (Qada) are made up after Eid; missed daily prayers during your cycle are permanently waived.',
    fallbackPassage: {
      id: 'curated-qada',
      bookTitle: 'Sahih Muslim (Kitab al-Hayd · Aishah RA)',
      authorName: 'Hadith & Unanimous Fiqh',
      excerpt:
        '"We were ordered to make up the fasts (Qada) and were not ordered to make up the prayers." Complete Qada fasts before next Ramadan; Shawwal fasts follow Qada.',
      source: 'curated',
    },
  },
];

const FALLBACK_KEYWORDS: Record<FiqhTopicId, string[]> = {
  qada: ['make up', 'makeup', 'qada', 'missed', 'fast', 'fasts', 'prayer', 'prayers', 'salah', 'namaz', 'waive', 'repay', 'compensat', 'after eid', 'before ramadan'],
  mushaf: ['mushaf', 'phone', 'screen', 'digital', 'app', 'touch', 'physical', 'paper', 'hold', 'glove', 'barrier', 'tablet'],
  qadr: ['qadr', 'laylatul', 'last 10', 'last ten', 'odd night', 'night of power', '27th'],
  dhikr: ['dhikr', 'zikr', 'tasbih', 'tasbeeh', 'istighfar', 'dua', 'duas', 'salawat', 'durood', 'remembrance', 'supplicat', 'wudu'],
  quran_audio: ['quran', 'qur\'an', 'listen', 'audio', 'recite', 'recitation', 'memory', 'memoriz', 'surah', 'ayah', 'tilawah'],
};

function matchFallbackTopic(query: string): FiqhTopicInfo | null {
  const q = query.toLowerCase();
  let best: { topic: FiqhTopicId; score: number } | null = null;
  for (const [topicId, keywords] of Object.entries(FALLBACK_KEYWORDS) as [FiqhTopicId, string[]][]) {
    let score = 0;
    for (const kw of keywords) {
      if (q.includes(kw)) {
        score += kw.includes(' ') ? 3 : 2;
      }
    }
    if (score > 0 && (!best || score > best.score)) {
      best = { topic: topicId, score };
    }
  }
  return best ? (FIQH_TOPICS.find((t) => t.id === best.topic) ?? null) : null;
}

export async function fetchQafFiqhPassages(
  topic: FiqhTopicId,
  customQuery?: string
): Promise<{ source: 'qaf_api' | 'curated'; passages: QafPassage[] }> {
  const trimmed = customQuery?.trim() ?? '';
  const params = new URLSearchParams({ topic });
  if (trimmed.length > 1) {
    params.set('q', trimmed);
  }

  try {
    const res = await fetch(`/api/qaf-fiqh?${params.toString()}`);
    if (res.ok) {
      const contentType = res.headers.get('content-type') ?? '';
      if (contentType.includes('application/json')) {
        const data = (await res.json()) as {
          source?: 'qaf_api' | 'curated';
          passages?: QafPassage[];
        };
        if (Array.isArray(data.passages) && data.passages.length > 0) {
          return {
            source: data.source === 'qaf_api' ? 'qaf_api' : 'curated',
            passages: data.passages,
          };
        }
      }
    }
  } catch {
    // Fall back to curated local passage
  }

  if (trimmed.length > 0) {
    const bestMatch = matchFallbackTopic(trimmed);
    return {
      source: 'curated',
      passages: bestMatch ? [bestMatch.fallbackPassage] : [],
    };
  }

  const matched = FIQH_TOPICS.find((t) => t.id === topic) ?? FIQH_TOPICS[0];
  return {
    source: 'curated',
    passages: [matched.fallbackPassage],
  };
}
