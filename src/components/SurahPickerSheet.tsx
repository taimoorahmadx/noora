import { useMemo, useState } from 'react';
import { renderSheet } from '../utils/sheetPortal';
import { Play, Search, Volume2 } from 'lucide-react';
import { useAudio } from '../context/AudioContext';

interface SurahPickerSheetProps {
  open: boolean;
  onClose: () => void;
}

export function SurahPickerSheet({ open, onClose }: SurahPickerSheetProps) {
  const {
    chapters,
    chaptersSource,
    activeChapter,
    isPlaying,
    selectChapter,
  } = useAudio();
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return chapters;
    return chapters.filter(
      (c) =>
        String(c.id).includes(q) ||
        c.nameSimple.toLowerCase().includes(q) ||
        c.translatedName.toLowerCase().includes(q) ||
        c.nameArabic.includes(q)
    );
  }, [chapters, query]);

  if (!open) return null;

  return renderSheet(
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div
        className="modal-sheet"
        style={{ maxHeight: '78vh', display: 'flex', flexDirection: 'column' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h3 className="serif-title" style={{ fontSize: 18 }}>
              Choose Surah
            </h3>
            <span style={{ fontSize: 11, color: 'var(--muted-fg)' }}>
              {chapters.length} Surahs ·{' '}
              {chaptersSource === 'quran_foundation'
                ? 'Quran Foundation API'
                : 'Mishary Alafasy'}
            </span>
          </div>
          <button type="button" className="btn-ghost" onClick={onClose}>
            Close
          </button>
        </div>

        {/* Search Input */}
        <div style={{ position: 'relative' }}>
          <Search
            size={15}
            color="var(--muted-fg)"
            style={{
              position: 'absolute',
              left: 12,
              top: '50%',
              transform: 'translateY(-50%)',
              pointerEvents: 'none',
            }}
          />
          <input
            type="text"
            className="input-field"
            placeholder="Search by name, meaning, or number…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{ paddingLeft: 36 }}
            autoFocus
          />
        </div>

        {/* Scrollable Surah List */}
        <div
          style={{
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: 4,
            paddingRight: 2,
          }}
        >
          {filtered.length === 0 ? (
            <p style={{ fontSize: 12.5, color: 'var(--muted-fg)', textAlign: 'center', padding: '20px 0' }}>
              No Surah matches &ldquo;{query}&rdquo;.
            </p>
          ) : (
            filtered.map((ch) => {
              const isActive = ch.id === activeChapter.id;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => {
                    selectChapter(ch.id, true);
                    onClose();
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    padding: '10px 10px',
                    borderRadius: 12,
                    textAlign: 'left',
                    background: isActive ? 'var(--primary-soft)' : 'transparent',
                    border: `1px solid ${isActive ? 'var(--primary)' : 'transparent'}`,
                  }}
                >
                  <span
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: 8,
                      background: isActive ? 'var(--primary)' : 'var(--muted)',
                      color: isActive ? 'var(--primary-fg)' : 'var(--muted-fg)',
                      fontSize: 11,
                      fontWeight: 700,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {isActive && isPlaying ? (
                      <Volume2 size={13} />
                    ) : isActive ? (
                      <Play size={11} style={{ marginLeft: 1 }} />
                    ) : (
                      ch.id
                    )}
                  </span>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        fontSize: 13.5,
                        fontWeight: 600,
                        color: isActive ? 'var(--primary)' : 'var(--fg)',
                      }}
                    >
                      {ch.nameSimple}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--muted-fg)' }}>
                      {ch.translatedName} · {ch.versesCount} verses
                    </div>
                  </div>

                  <span
                    className="arabic-text"
                    translate="no"
                    style={{
                      fontSize: 17,
                      color: isActive ? 'var(--primary)' : 'var(--fg)',
                      flexShrink: 0,
                    }}
                  >
                    {ch.nameArabic}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

