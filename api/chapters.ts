declare const process: { env: Record<string, string | undefined> };

interface VercelRes {
  status: (code: number) => VercelRes;
  json: (body: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

interface ChapterItem {
  id: number;
  nameSimple: string;
  nameArabic: string;
  translatedName: string;
  versesCount: number;
}

let cachedToken: { value: string; expiresAt: number } | null = null;

async function getToken(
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

  for (const scope of ['content.quran.read', 'content']) {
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

export default async function handler(_req: unknown, res: VercelRes) {
  res.setHeader('Cache-Control', 's-maxage=86400, stale-while-revalidate');

  const clientId = process.env.QURAN_FOUNDATION_CLIENT_ID;
  const clientSecret = process.env.QURAN_FOUNDATION_CLIENT_SECRET;
  const isPrelive = process.env.QURAN_FOUNDATION_ENV === 'prelive';

  if (!clientId || !clientSecret) {
    return res.status(200).json({ source: 'unconfigured', chapters: [] });
  }

  const apiBase = isPrelive
    ? 'https://apis-prelive.quran.foundation/content/api/v4'
    : 'https://apis.quran.foundation/content/api/v4';

  const requestChapters = async (token: string) =>
    fetch(`${apiBase}/chapters?language=en`, {
      headers: {
        'x-auth-token': token,
        'x-client-id': clientId,
      },
    });

  try {
    let token = await getToken(clientId, clientSecret, isPrelive);
    if (!token) {
      return res.status(200).json({ source: 'error', chapters: [] });
    }

    let apiRes = await requestChapters(token);
    if (apiRes.status === 401) {
      cachedToken = null;
      token = await getToken(clientId, clientSecret, isPrelive, true);
      if (token) {
        apiRes = await requestChapters(token);
      }
    }

    if (!apiRes.ok) {
      return res.status(200).json({ source: 'error', chapters: [] });
    }

    const data = (await apiRes.json()) as {
      chapters?: Array<{
        id: number;
        name_simple: string;
        name_arabic: string;
        verses_count: number;
        translated_name?: { name?: string };
      }>;
    };

    const chapters: ChapterItem[] = (data.chapters ?? []).map((c) => ({
      id: c.id,
      nameSimple: c.name_simple,
      nameArabic: c.name_arabic,
      translatedName: c.translated_name?.name ?? '',
      versesCount: c.verses_count,
    }));

    return res.status(200).json({
      source: 'quran_foundation',
      chapters,
    });
  } catch {
    return res.status(200).json({ source: 'error', chapters: [] });
  }
}

