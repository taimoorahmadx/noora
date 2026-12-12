import { useEffect, useState } from 'react';
import { renderSheet } from '../utils/sheetPortal';
import { Check, ExternalLink, Heart, Loader2 } from 'lucide-react';
import { usePlanner } from '../context/PlannerContext';
import {
  FALLBACK_LAUNCHGOOD_CAMPAIGNS,
  fetchLiveLaunchGoodCampaigns,
  LiveCampaign,
} from '../services/partnerApis';

interface SadaqahSheetProps {
  open: boolean;
  onClose: () => void;
}

const QUICK_LOG_COUNTS = [1, 3, 10] as const;

export function SadaqahSheet({ open, onClose }: SadaqahSheetProps) {
  const { state, recordSadaqahMeal } = usePlanner();
  const isDark = state.themeMode === 'dark';
  const [campaigns, setCampaigns] = useState<LiveCampaign[]>(FALLBACK_LAUNCHGOOD_CAMPAIGNS);
  const [loadingCampaigns, setLoadingCampaigns] = useState(false);
  const [justLogged, setJustLogged] = useState<number | null>(null);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setLoadingCampaigns(true);
    fetchLiveLaunchGoodCampaigns()
      .then((list) => {
        if (!cancelled) setCampaigns(list);
      })
      .finally(() => {
        if (!cancelled) setLoadingCampaigns(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open]);

  if (!open) return null;

  const handleLog = (meals: number) => {
    recordSadaqahMeal(meals);
    setJustLogged(meals);
    window.setTimeout(() => setJustLogged(null), 1800);
  };

  const sourceBadge = (source: LiveCampaign['source']) => {
    if (source === 'launchgood_api') return 'Live · LaunchGood API';
    if (source === 'ummah_api') return 'Live · LaunchGood';
    return null;
  };

  return renderSheet(
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()} style={{ gap: 13 }}>
        <div className="sheet-art-wash" aria-hidden="true">
          <img
            src={isDark ? '/worship/dark-sadaqah.jpg' : '/worship/light-sadaqah.jpg'}
            alt=""
            style={{ objectPosition: 'center 42%' }}
          />
        </div>
        <div className="sheet-grabber" aria-hidden="true" />

        <div style={{ position: 'relative', zIndex: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Heart size={18} color="var(--amber)" />
            <h3 className="serif-title" style={{ fontSize: 19 }}>
              Feed a Fasting Person
            </h3>
          </div>
          <button type="button" className="btn-ghost" onClick={onClose}>
            Done
          </button>
        </div>

        {/* Warm Hero Impact Counter */}
        <div
          style={{
            position: 'relative',
            zIndex: 1,
            padding: '14px 16px',
            borderRadius: 18,
            background: 'var(--card-warm)',
            border: '1px solid rgba(216, 165, 108, 0.28)',
            display: 'flex',
            alignItems: 'baseline',
            justifyContent: 'space-between',
            gap: 10,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
            <span className="serif-title" style={{ fontSize: 34, lineHeight: 1, color: 'var(--amber-text)', fontVariantNumeric: 'tabular-nums' }}>
              {state.sadaqahMealsGiven}
            </span>
            <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--fg)' }}>
              {state.sadaqahMealsGiven === 1 ? 'meal given' : 'meals given'}
            </span>
          </div>
          <span style={{ fontSize: 11, color: 'var(--muted-fg)' }}>
            Voluntary Sadaqah
          </span>
        </div>

        {/* Live LaunchGood Campaigns */}
        <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
          {loadingCampaigns && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11.5, color: 'var(--muted-fg)' }}>
              <Loader2 size={12} className="spin" />
              <span>Loading live LaunchGood campaigns…</span>
            </div>
          )}

          {campaigns.map((campaign) => {
            const badge = sourceBadge(campaign.source);
            return (
              <a
                key={campaign.id}
                href={campaign.url}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  padding: '13px 14px',
                  borderRadius: 16,
                  border: '1px solid var(--border-subtle)',
                  background: 'var(--muted)',
                  textDecoration: 'none',
                  color: 'var(--fg)',
                }}
              >
                <div style={{ minWidth: 0 }}>
                  {badge && (
                    <span
                      style={{
                        fontSize: 10,
                        fontWeight: 600,
                        color: 'var(--primary)',
                        textTransform: 'uppercase',
                        letterSpacing: '0.04em',
                      }}
                    >
                      {badge}
                    </span>
                  )}
                  <div style={{ fontSize: 13.5, fontWeight: 600 }}>{campaign.title}</div>
                  <div
                    style={{
                      fontSize: 11.5,
                      color: 'var(--muted-fg)',
                      marginTop: 2,
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                    }}
                  >
                    {campaign.subtitle}
                  </div>
                </div>
                <span
                  style={{
                    width: 30,
                    height: 30,
                    borderRadius: 10,
                    background: 'var(--amber-soft)',
                    color: 'var(--amber-text)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <ExternalLink size={14} />
                </span>
              </a>
            );
          })}
        </div>

        {/* Honest Personal Meal Log */}
        <div
          style={{
            position: 'relative',
            zIndex: 1,
            paddingTop: 4,
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}
        >
          <span style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--muted-fg)' }}>
            Already gave on LaunchGood? Log meals
          </span>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
            {QUICK_LOG_COUNTS.map((meals) => {
              const logged = justLogged === meals;
              return (
                <button
                  key={meals}
                  type="button"
                  onClick={() => handleLog(meals)}
                  style={{
                    padding: '11px 8px',
                    borderRadius: 999,
                    fontWeight: 600,
                    fontSize: 12.5,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 5,
                    background: logged ? 'var(--primary-soft)' : 'var(--amber-soft)',
                    color: logged ? 'var(--primary)' : 'var(--amber-text)',
                    border: logged ? '1px solid var(--primary)' : '1px solid rgba(216, 165, 108, 0.25)',
                    transition: 'transform 120ms ease, background 180ms ease',
                  }}
                >
                  {logged ? (
                    <>
                      <Check size={13} />
                      <span>Logged</span>
                    </>
                  ) : (
                    <span>+{meals} {meals === 1 ? 'meal' : 'meals'}</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
