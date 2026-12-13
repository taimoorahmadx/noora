import { useEffect, useState } from 'react';
import { BookOpen, Loader2, Search, ShieldCheck } from 'lucide-react';
import { usePlanner } from '../context/PlannerContext';
import {
  fetchQafFiqhPassages,
  FiqhTopicId,
  QafPassage,
} from '../services/partnerApis';
import { renderSheet } from '../utils/sheetPortal';

interface FiqhQuickCheckSheetProps {
  open: boolean;
  initialTopic?: FiqhTopicId;
  onClose: () => void;
}

function isArabicText(str: string): boolean {
  return /[\u0600-\u06FF]/.test(str);
}

export function FiqhQuickCheckSheet({
  open,
  initialTopic,
  onClose,
}: FiqhQuickCheckSheetProps) {
  const { state } = usePlanner();
  const isDark = state.themeMode === 'dark';
  const [searchInput, setSearchInput] = useState('');
  const [submittedSearch, setSubmittedSearch] = useState('');
  const [passages, setPassages] = useState<QafPassage[]>([]);
  const [source, setSource] = useState<'qaf_api' | 'curated'>('curated');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open || !submittedSearch) return;
    let cancelled = false;
    setLoading(true);
    fetchQafFiqhPassages(initialTopic ?? 'quran_audio', submittedSearch)
      .then((res) => {
        if (!cancelled) {
          setPassages(res.passages);
          setSource(res.source);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open, initialTopic, submittedSearch]);

  if (!open) return null;

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchInput.trim();
    if (!trimmed) return;
    setSubmittedSearch(trimmed);
  };

  return renderSheet(
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div
        className="modal-sheet"
        style={{ maxHeight: '82vh', display: 'flex', flexDirection: 'column', gap: 12 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sheet-art-wash" aria-hidden="true">
          <img
            src={isDark ? '/worship/dark-qaf.jpg' : '/worship/light-qaf.jpg'}
            alt=""
            style={{ objectPosition: 'center 46%' }}
          />
        </div>
        <div className="sheet-grabber" aria-hidden="true" />

        {/* Header */}
        <div style={{ position: 'relative', zIndex: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <ShieldCheck size={18} color="var(--primary)" />
            <div>
              <h3 className="serif-title" style={{ fontSize: 19 }}>
                Ask Qaf
              </h3>
              <span style={{ fontSize: 11, color: 'var(--muted-fg)' }}>
                {submittedSearch && source === 'qaf_api'
                  ? 'Live Qaf · 8,000+ classical books'
                  : '8,000+ classical books'}
              </span>
            </div>
          </div>
          <button type="button" className="btn-ghost" onClick={onClose}>
            Done
          </button>
        </div>

        {/* Search Bar */}
        <form onSubmit={handleSearchSubmit} style={{ position: 'relative', zIndex: 1, display: 'flex', gap: 6 }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <Search
              size={14}
              color="var(--muted-fg)"
              style={{
                position: 'absolute',
                left: 11,
                top: '50%',
                transform: 'translateY(-50%)',
                pointerEvents: 'none',
              }}
            />
            <input
              type="text"
              className="input-field"
              placeholder="Ask a fiqh question…"
              value={searchInput}
              onChange={(e) => {
                setSearchInput(e.target.value);
                if (!e.target.value.trim()) {
                  setSubmittedSearch('');
                  setPassages([]);
                }
              }}
              autoFocus
              style={{ paddingLeft: 33, fontSize: 12.5, background: 'var(--muted)', borderColor: 'var(--border-subtle)' }}
            />
          </div>
          <button
            type="submit"
            className="btn-ghost"
            style={{
              padding: '0 13px',
              background: 'var(--primary-soft)',
              color: 'var(--primary)',
              borderColor: 'transparent',
              fontWeight: 600,
              borderRadius: 12,
            }}
          >
            Search
          </button>
        </form>

        {/* Results or Calm Empty State */}
        <div
          className="no-scrollbar"
          style={{
            position: 'relative',
            zIndex: 1,
            overflowY: 'auto',
            flex: 1,
            minHeight: 140,
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
            paddingBottom: 4,
          }}
        >
          {!submittedSearch ? (
            <div
              style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                textAlign: 'center',
                padding: '28px 16px',
                gap: 8,
                color: 'var(--muted-fg)',
              }}
            >
              <BookOpen size={22} opacity={0.55} color="var(--amber-text)" />
              <p style={{ fontSize: 12.5, lineHeight: 1.55, maxWidth: 260 }}>
                Search classical fiqh texts for any question — results appear here with cited sources.
              </p>
              <p style={{ fontSize: 11, opacity: 0.72, maxWidth: 250 }}>
                For personal rulings, consult a qualified scholar.
              </p>
            </div>
          ) : loading ? (
            <div
              style={{
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                padding: '32px 12px',
                fontSize: 12.5,
                color: 'var(--muted-fg)',
              }}
            >
              <Loader2 size={15} className="spin" />
              <span>Searching classical texts…</span>
            </div>
          ) : passages.length === 0 ? (
            <div
              style={{
                padding: '16px 14px',
                borderRadius: 16,
                background: 'var(--muted)',
                border: '1px solid var(--border-subtle)',
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="eyebrow" style={{ color: 'var(--primary)' }}>
                  No match found
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setSearchInput('');
                    setSubmittedSearch('');
                    setPassages([]);
                  }}
                  style={{ fontSize: 11, color: 'var(--muted-fg)', textDecoration: 'underline' }}
                >
                  Clear
                </button>
              </div>
              <p style={{ fontSize: 12, color: 'var(--muted-fg)', lineHeight: 1.55 }}>
                No offline match for &ldquo;{submittedSearch}&rdquo;. Full search across 8,000+ books activates when deployed with Qaf API access.
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 2px' }}>
                <span className="eyebrow" style={{ color: 'var(--primary)' }}>
                  {source === 'qaf_api' ? 'Qaf Classical Sources' : 'Reference Match'}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setSearchInput('');
                    setSubmittedSearch('');
                    setPassages([]);
                  }}
                  style={{ fontSize: 11, color: 'var(--muted-fg)', textDecoration: 'underline' }}
                >
                  Clear
                </button>
              </div>

              {passages.map((p) => (
                <div
                  key={p.id}
                  style={{
                    padding: '12px 14px',
                    borderRadius: 16,
                    background: 'var(--card-warm)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <div
                    style={{
                      paddingLeft: 12,
                      borderLeft: '2px solid var(--amber)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 5,
                    }}
                  >
                    <div style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--amber-text)' }}>
                      {p.bookTitle}
                    </div>
                    <p
                      className={isArabicText(p.excerpt) ? 'arabic-text' : undefined}
                      style={{
                        fontSize: isArabicText(p.excerpt) ? 16 : 12.5,
                        color: 'var(--fg)',
                        lineHeight: 1.55,
                      }}
                    >
                      {p.excerpt}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
