declare const process: { env: Record<string, string | undefined> };

interface VercelReq {
  query: Record<string, string | string[] | undefined>;
}
interface VercelRes {
  status: (code: number) => VercelRes;
  json: (body: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

const ALAFASY_RECITER_ID = 7;

let cachedToken: { value: string; expiresAt: number } | null = null;

async function getQuranFoundationToken(
  clientId: string,
  clientSecret: string,
  isPrelive: boolean,
  forceRefresh = false
): Promise<string | null> {
  if (!forceRefresh && cachedToken && Date.now() < cachedToken.expiresAt - 60_000) {
    return cachedToken.value;
  }

  const tokenHost = isPrelive
    ? 'https://prelive-oauth2.quran.foundation'
    : 'https://oauth2.quran.foundation';

  const basicAuth = btoa(`${clientId}:${clientSecret}`);

  // New Backend/server apps hold granular scopes (content.audio.read); legacy apps hold `content`
  for (const scope of ['content.audio.read', 'content']) {
    const body = new URLSearchParams({
      grant_type: 'client_credentials',
      scope,
    });
    try {
      const res = await fetch(`${tokenHost}/oauth2/token`, {
        method: 'POST',
        headers: {
          Authorization: `Basic ${basicAuth}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: body.toString(),
      });
      if (!res.ok) continue;
      const data = (await res.json()) as {
        access_token?: string;
        expires_in?: number;
      };
      if (data.access_token) {
        cachedToken = {
          value: data.access_token,
          expiresAt: Date.now() + (data.expires_in ?? 3600) * 1000,
        };
        return data.access_token;
      }
    } catch {
      // Try next scope
    }
  }
  return null;
}

async function fetchChapterAudioUrl(
  apiBase: string,
  clientId: string,
  token: string,
  chapter: number
): Promise<{ status: number; audioUrl: string | null }> {
  const apiRes = await fetch(
    `${apiBase}/audio/reciters/${ALAFASY_RECITER_ID}/chapters?chapter=${chapter}`,
    {
      headers: {
        'x-auth-token': token,
        'x-client-id': clientId,
      },
    }
  );
  if (!apiRes.ok) {
    return { status: apiRes.status, audioUrl: null };
  }
  const data = (await apiRes.json()) as {
    audio_files?: Array<{ audio_url?: string }>;
    audio_file?: { audio_url?: string };
  };
  const audioUrl =
    data.audio_file?.audio_url ?? data.audio_files?.[0]?.audio_url ?? null;

  return {
    status: apiRes.status,
    audioUrl:
      typeof audioUrl === 'string' && audioUrl.startsWith('http')
        ? audioUrl
        : null,
  };
}

export default async function handler(req: VercelReq, res: VercelRes) {
  res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate');

  const rawChapter = Array.isArray(req.query.chapter)
    ? req.query.chapter[0]
    : req.query.chapter;
  const chapter = Number(rawChapter);
  if (!Number.isInteger(chapter) || chapter < 1 || chapter > 114) {
    return res.status(400).json({ configured: false, audioUrl: null, error: 'Invalid chapter' });
  }

  const clientId = process.env.QURAN_FOUNDATION_CLIENT_ID;
  const clientSecret = process.env.QURAN_FOUNDATION_CLIENT_SECRET;
  const isPrelive = process.env.QURAN_FOUNDATION_ENV === 'prelive';

  if (!clientId || !clientSecret) {
    return res.status(200).json({ configured: false, audioUrl: null });
  }

  const apiBase = isPrelive
    ? 'https://apis-prelive.quran.foundation/content/api/v4'
    : 'https://apis.quran.foundation/content/api/v4';

  try {
    let token = await getQuranFoundationToken(clientId, clientSecret, isPrelive);
    if (!token) {
      return res.status(200).json({ configured: true, audioUrl: null });
    }

    let result = await fetchChapterAudioUrl(apiBase, clientId, token, chapter);

    // Per docs: on 401, clear cached token, obtain a new one, and retry once
    if (result.status === 401) {
      cachedToken = null;
      token = await getQuranFoundationToken(clientId, clientSecret, isPrelive, true);
      if (token) {
        result = await fetchChapterAudioUrl(apiBase, clientId, token, chapter);
      }
    }

    return res.status(200).json({
      configured: true,
      audioUrl: result.audioUrl,
    });
  } catch {
    return res.status(200).json({ configured: true, audioUrl: null });
  }
}
