declare const process: { env: Record<string, string | undefined> };

interface VercelReq {
  method?: string;
}
interface VercelRes {
  status: (code: number) => VercelRes;
  json: (body: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

interface CampaignItem {
  id: string;
  title: string;
  subtitle: string;
  url: string;
  source: 'launchgood_api' | 'ummah_api' | 'curated';
}

const CURATED_FALLBACK: CampaignItem[] = [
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

let cachedLgToken: { value: string; expiresAt: number } | null = null;

async function getLaunchGoodToken(): Promise<string | null> {
  const directToken = process.env.LAUNCHGOOD_ACCESS_TOKEN;
  if (directToken) return directToken;

  const clientId = process.env.LAUNCHGOOD_CLIENT_ID;
  const clientSecret = process.env.LAUNCHGOOD_CLIENT_SECRET;
  if (!clientId || !clientSecret) return null;

  if (cachedLgToken && Date.now() < cachedLgToken.expiresAt - 60_000) {
    return cachedLgToken.value;
  }

  const basicAuth = btoa(`${clientId}:${clientSecret}`);
  const body = new URLSearchParams({
    grant_type: 'client_credentials',
    scope: 'campaigns:read',
  });

  try {
    const res = await fetch('https://api2.launchgood.com/oauth/token', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${basicAuth}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: body.toString(),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      access_token?: string;
      expires_in?: number;
    };
    if (!data.access_token) return null;
    cachedLgToken = {
      value: data.access_token,
      expiresAt: Date.now() + (data.expires_in ?? 900) * 1000, // 15-min default
    };
    return data.access_token;
  } catch {
    return null;
  }
}

export default async function handler(_req: VercelReq, res: VercelRes) {
  res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate');

  // 1) Official LaunchGood Developer API (server-side only)
  const token = await getLaunchGoodToken();
  if (token) {
    try {
      const apiRes = await fetch(
        'https://api2.launchgood.com/campaigns?zakatVerified=true',
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: 'application/json',
          },
        }
      );
      if (apiRes.ok) {
        const json = (await apiRes.json()) as {
          data?: Array<{
            id?: string | number;
            title?: string;
            name?: string;
            subtitle?: string;
            summary?: string;
            url?: string;
            slug?: string;
          }>;
          campaigns?: Array<{
            id?: string | number;
            title?: string;
            name?: string;
            subtitle?: string;
            summary?: string;
            url?: string;
            slug?: string;
          }>;
        };
        const items = json.data ?? json.campaigns ?? [];
        const mapped = items
          .slice(0, 3)
          .map((item, idx): CampaignItem | null => {
            const title = item.title ?? item.name;
            if (!title) return null;
            const url =
              item.url ??
              (item.slug
                ? `https://www.launchgood.com/campaign/${item.slug}`
                : 'https://www.launchgood.com/v4/discover?q=ramadan');
            return {
              id: String(item.id ?? `lg-${idx}`),
              title,
              subtitle:
                item.subtitle ?? item.summary ?? 'Verified LaunchGood campaign',
              url,
              source: 'launchgood_api',
            };
          })
          .filter((c): c is CampaignItem => c !== null);

        if (mapped.length > 0) {
          return res.status(200).json({ campaigns: mapped });
        }
      }
    } catch {
      // Fall through to public widget
    }
  }

  // 2) Public zero-key LaunchGood ecosystem campaign widget (UmmahAPI)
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
        return res.status(200).json({
          campaigns: [
            {
              id: 'ummah-live',
              title: data.title,
              subtitle:
                data.description ?? 'Live featured campaign via LaunchGood',
              url: link,
              source: 'ummah_api',
            },
            CURATED_FALLBACK[0],
          ],
        });
      }
    }
  } catch {
    // Fall through to curated fallback
  }

  return res.status(200).json({ campaigns: CURATED_FALLBACK });
}

