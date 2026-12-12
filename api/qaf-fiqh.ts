declare const process: { env: Record<string, string | undefined> };

interface VercelReq {
  query: Record<string, string | string[] | undefined>;
}

interface VercelRes {
  status: (code: number) => VercelRes;
  json: (body: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

export interface QafPassageItem {
  id: string;
  bookTitle: string;
  authorName: string;
  excerpt: string;
  source: 'qaf_api' | 'curated';
}

const TOPIC_ARABIC_QUERIES: Record<string, string> = {
  quran_audio: 'قراءة الحائض القرآن واستماع الحائض للقرآن',
  dhikr: 'ذكر الله للحائض والتسبيح والاستغفار والدعاء',
  qadr: 'الحائض في العشر الأواخر وليلة القدر والذكر',
  mushaf: 'مس المصحف للحائض والقرآن من غير مس',
  qada: 'قضاء الحائض الصوم دون الصلاة',
};

const CURATED_PASSAGES: Record<string, QafPassageItem[]> = {
  quran_audio: [
    {
      id: 'curated-quran-audio',
      bookTitle: 'Al-Mughni (Ibn Qudamah) · Fiqh Consensus',
      authorName: 'Classical Hanbali & Majority Reference',
      excerpt:
        'Listening to Quran recitation and reflecting upon it is unanimously permissible during menstruation. Regarding verbal recitation without touching the physical Mushaf, Imam Malik and Ibn Taymiyyah permitted it due to necessity and prolonged excuse.',
      source: 'curated',
    },
  ],
  dhikr: [
    {
      id: 'curated-dhikr',
      bookTitle: 'Sahih al-Bukhari & Al-Majmu (An-Nawawi)',
      authorName: 'Unanimous Scholarly Consensus',
      excerpt:
        'Scholars agree unanimously that a menstruating woman may engage in Tasbih, Tahmid, Takbir, Istighfar, Salawat, and all supplications (dua) without restriction.',
      source: 'curated',
    },
  ],
  qadr: [
    {
      id: 'curated-qadr',
      bookTitle: 'Fatawa & Lataif al-Maarif (Ibn Rajab)',
      authorName: 'Classical Ramadan Reference',
      excerpt:
        'The Prophet (ﷺ) told Aishah during her cycle: "Do everything the pilgrim does except circumambulating the House." Night worship on Laylatul Qadr through dua, istighfar, dhikr, and charity remains fully open.',
      source: 'curated',
    },
  ],
  mushaf: [
    {
      id: 'curated-mushaf',
      bookTitle: 'Al-Mawsuah al-Fiqhiyyah · Contemporary Fatawa',
      authorName: 'Four Madhhabs & Digital Ruling',
      excerpt:
        'The four major schools prohibit directly touching the physical Arabic Mushaf without purity. Reading from a phone screen or audio-first listening does not take the ruling of touching a physical Mushaf.',
      source: 'curated',
    },
  ],
  qada: [
    {
      id: 'curated-qada',
      bookTitle: 'Sahih Muslim (Kitab al-Hayd · Aishah RA)',
      authorName: 'Hadith & Unanimous Fiqh',
      excerpt:
        '"We were ordered to make up the fasts (Qada) and were not ordered to make up the prayers." Missed Ramadan fasts are made up before the next Ramadan; recommended fasts like 6 of Shawwal follow Qada.',
      source: 'curated',
    },
  ],
};

function extractPassages(json: unknown): QafPassageItem[] {
  if (!json || typeof json !== 'object') return [];
  const obj = json as Record<string, unknown>;
  const rawList =
    (Array.isArray(obj.results) ? obj.results : null) ??
    (Array.isArray(obj.passages) ? obj.passages : null) ??
    (Array.isArray(obj.data) ? obj.data : null) ??
    (Array.isArray(obj.hits) ? obj.hits : null) ??
    [];

  const mapped: QafPassageItem[] = [];
  for (let i = 0; i < rawList.length && mapped.length < 3; i++) {
    const item = rawList[i] as Record<string, unknown>;
    if (!item || typeof item !== 'object') continue;
    const rawText =
      (typeof item.text === 'string' ? item.text : null) ??
      (typeof item.snippet === 'string' ? item.snippet : null) ??
      (typeof item.content === 'string' ? item.content : null) ??
      (typeof item.passage === 'string' ? item.passage : null) ??
      '';
    const cleaned = rawText.replace(/<[^>]+>/g, '').trim();
    if (!cleaned) continue;

    const bookObj =
      item.book && typeof item.book === 'object'
        ? (item.book as Record<string, unknown>)
        : null;
    const authorObj =
      item.author && typeof item.author === 'object'
        ? (item.author as Record<string, unknown>)
        : null;

    const bookTitle =
      (typeof bookObj?.title === 'string' ? bookObj.title : null) ??
      (typeof bookObj?.name === 'string' ? bookObj.name : null) ??
      (typeof item.bookTitle === 'string' ? item.bookTitle : null) ??
      (typeof item.book_title === 'string' ? item.book_title : null) ??
      (typeof item.title === 'string' ? item.title : null) ??
      'Classical Islamic Text (Qaf)';

    const authorName =
      (typeof authorObj?.name === 'string' ? authorObj.name : null) ??
      (typeof item.authorName === 'string' ? item.authorName : null) ??
      (typeof item.author_name === 'string' ? item.author_name : null) ??
      'Classical Scholar';

    mapped.push({
      id: String(item.id ?? `qaf-${i}`),
      bookTitle,
      authorName,
      excerpt: cleaned.length > 340 ? `${cleaned.slice(0, 337)}…` : cleaned,
      source: 'qaf_api',
    });
  }
  return mapped;
}

export default async function handler(req: VercelReq, res: VercelRes) {
  res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate');

  const rawTopic = Array.isArray(req.query.topic)
    ? req.query.topic[0]
    : req.query.topic;
  const rawQuery = Array.isArray(req.query.q) ? req.query.q[0] : req.query.q;

  const topicKey =
    rawTopic && rawTopic in TOPIC_ARABIC_QUERIES ? rawTopic : 'quran_audio';
  const searchQuery =
    rawQuery && rawQuery.trim().length > 1
      ? rawQuery.trim()
      : TOPIC_ARABIC_QUERIES[topicKey];

  const apiKey = process.env.QAF_API_KEY;
  if (apiKey) {
    try {
      const searchQaf = async (withGenreFilter: boolean) => {
        const body: Record<string, unknown> = {
          query: searchQuery,
          limit: 3,
        };
        if (withGenreFilter) {
          body.filter = { genres: ['fiqh'] };
        }
        return fetch('https://api.qaf.ai/v1/search', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(body),
        });
      };

      let qafRes = await searchQaf(true);
      let passages: QafPassageItem[] = [];

      if (qafRes.ok) {
        passages = extractPassages(await qafRes.json());
      }
      if (passages.length === 0) {
        qafRes = await searchQaf(false);
        if (qafRes.ok) {
          passages = extractPassages(await qafRes.json());
        }
      }

      if (passages.length > 0) {
        return res.status(200).json({
          source: 'qaf_api',
          passages,
        });
      }
    } catch {
      // Fall through to curated classical reference
    }
  }

  return res.status(200).json({
    source: 'curated',
    passages: CURATED_PASSAGES[topicKey] ?? CURATED_PASSAGES.quran_audio,
  });
}

