import { useState } from 'react';
import { renderSheet } from '../utils/sheetPortal';
import {
  ArrowLeft,
  BookOpen,
  Check,
  ChevronRight,
  Copy,
  Feather,
  HeartHandshake,
  Plus,
  Sparkles,
  Sun,
  Trash2,
  Wind,
} from 'lucide-react';
import { DUA_CATEGORIES, type DuaCategory, type DuaCategoryId } from '../data/duas';
import { usePlanner } from '../context/PlannerContext';

const CATEGORY_ICONS: Record<DuaCategoryId, typeof BookOpen> = {
  quranic: BookOpen,
  sunnah: Sun,
  ease: Wind,
  istighfar: Sparkles,
  salawat: HeartHandshake,
  personal: Feather,
};

interface DuasSheetProps {
  open: boolean;
  onClose: () => void;
}

export function DuasSheet({ open, onClose }: DuasSheetProps) {
  const { state, addCustomQadrDua, toggleCustomQadrDua, removeCustomQadrDua } = usePlanner();
  const isDark = state.themeMode === 'dark';
  const [selectedId, setSelectedId] = useState<DuaCategoryId | null>(null);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [draft, setDraft] = useState('');

  if (!open) return null;

  const selected: DuaCategory | undefined = selectedId
    ? DUA_CATEGORIES.find((c) => c.id === selectedId)
    : undefined;

  const handleClose = () => {
    setSelectedId(null);
    onClose();
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1500);
    } catch {
      // Clipboard unavailable in restricted contexts
    }
  };

  const handleCount = (id: string, target: number) => {
    setCounts((prev) => {
      const next = (prev[id] ?? 0) + 1;
      return { ...prev, [id]: next > target ? 0 : next };
    });
  };

  const handleAddPersonal = () => {
    const trimmed = draft.trim();
    if (!trimmed) return;
    addCustomQadrDua(trimmed);
    setDraft('');
  };

  return renderSheet(
    <div className="modal-backdrop" onClick={handleClose} role="dialog" aria-modal="true">
      <div
        className="modal-sheet"
        onClick={(e) => e.stopPropagation()}
        style={{ maxHeight: '86vh', gap: 12 }}
      >
        <div className="sheet-art-wash" aria-hidden="true">
          <img
            src={isDark ? '/worship/dark-duas.jpg' : '/worship/light-duas.jpg'}
            alt=""
            style={{ objectPosition: 'center 34%' }}
          />
        </div>
        <div className="sheet-grabber" aria-hidden="true" />
        {/* Header */}
        <div style={{ position: 'relative', zIndex: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {selected && (
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                aria-label="Back to categories"
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: 10,
                  background: 'var(--muted)',
                  color: 'var(--fg)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <ArrowLeft size={15} />
              </button>
            )}
            <div>
              <h3 className="serif-title" style={{ fontSize: 19, lineHeight: 1.15 }}>
                {selected ? selected.title : 'Duas'}
              </h3>
              <span style={{ fontSize: 11, color: 'var(--muted-fg)' }}>
                {selected ? selected.subtitle : 'Authentic Quran & Sahih Sunnah'}
              </span>
            </div>
          </div>
          <button type="button" className="btn-ghost" onClick={handleClose}>
            Done
          </button>
        </div>

        {/* View 1: Symmetrical Bento Grid (1 — 2 — 2 — 1) */}
        {!selected && (
          <div
            className="no-scrollbar"
            style={{
              position: 'relative',
              zIndex: 1,
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 10,
              overflowY: 'auto',
              paddingBottom: 4,
            }}
          >
            {[
              ...DUA_CATEGORIES.filter((c) => c.id === 'personal'),
              ...DUA_CATEGORIES.filter((c) => c.id !== 'personal'),
            ].map((cat) => {
              const Icon = CATEGORY_ICONS[cat.id];
              const isAmber = cat.tone === 'amber';
              const isPersonal = cat.id === 'personal';
              const isFullWidth = isPersonal;
              const count = isPersonal ? state.customQadrDuas.length : cat.duas.length;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedId(cat.id)}
                  style={{
                    gridColumn: isFullWidth ? '1 / -1' : undefined,
                    padding: isFullWidth ? '13px 14px' : '14px 13px',
                    borderRadius: 18,
                    border: isPersonal ? '1px solid rgba(216, 165, 108, 0.28)' : '1px solid var(--border-subtle)',
                    background: isPersonal ? 'var(--card-warm)' : 'var(--muted)',
                    display: 'flex',
                    flexDirection: isFullWidth ? 'row' : 'column',
                    alignItems: isFullWidth ? 'center' : 'flex-start',
                    justifyContent: 'space-between',
                    textAlign: 'left',
                    minHeight: isFullWidth ? 66 : 104,
                    gap: 10,
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: isFullWidth ? 'row' : 'column',
                      alignItems: isFullWidth ? 'center' : 'flex-start',
                      gap: isFullWidth ? 12 : 10,
                      minWidth: 0,
                      width: '100%',
                    }}
                  >
                    <div
                      style={{
                        width: 38,
                        height: 38,
                        borderRadius: 12,
                        background: isAmber ? 'var(--amber-soft)' : 'var(--primary-soft)',
                        color: isAmber ? 'var(--amber-text)' : 'var(--primary)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <Icon size={18} strokeWidth={1.85} />
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div className="serif-title" style={{ fontSize: 15.5, color: 'var(--fg)', lineHeight: 1.2 }}>
                        {cat.title}
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--muted-fg)', marginTop: 2 }}>
                        {isPersonal
                          ? count === 0
                            ? 'Add your own private duas'
                            : `${count} saved`
                          : `${count} duas`}
                      </div>
                    </div>
                  </div>
                  {isFullWidth && (
                    <ChevronRight size={16} color="var(--muted-fg)" style={{ flexShrink: 0, opacity: 0.75 }} />
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* View 2a: Personal Duas */}
        {selected?.id === 'personal' && (
          <div className="no-scrollbar" style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', gap: 10, overflowY: 'auto' }}>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                type="text"
                className="input-field"
                placeholder="Write a personal dua…"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleAddPersonal();
                }}
                maxLength={180}
                style={{ fontSize: 13 }}
              />
              <button
                type="button"
                onClick={handleAddPersonal}
                aria-label="Add dua"
                style={{
                  padding: '0 14px',
                  borderRadius: 12,
                  background: 'var(--primary)',
                  color: 'var(--primary-fg)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Plus size={16} />
              </button>
            </div>

            {state.customQadrDuas.length === 0 ? (
              <div
                style={{
                  padding: '20px 14px',
                  textAlign: 'center',
                  fontSize: 12.5,
                  color: 'var(--muted-fg)',
                  borderRadius: 14,
                  background: 'var(--muted)',
                }}
              >
                Your saved duas stay private on this device and sync with Last 10 Nights.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {state.customQadrDuas.map((item) => (
                  <div
                    key={item.id}
                    className="card"
                    style={{
                      padding: '10px 12px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => toggleCustomQadrDua(item.id)}
                      aria-label="Toggle dua prayed"
                      style={{
                        width: 22,
                        height: 22,
                        borderRadius: 7,
                        border: `1.5px solid ${item.made ? 'var(--primary)' : 'var(--border)'}`,
                        background: item.made ? 'var(--primary)' : 'transparent',
                        color: '#FAF7F2',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      {item.made && <Check size={13} strokeWidth={2.6} />}
                    </button>
                    <span
                      style={{
                        flex: 1,
                        fontSize: 13,
                        color: item.made ? 'var(--muted-fg)' : 'var(--fg)',
                        textDecoration: item.made ? 'line-through' : 'none',
                      }}
                    >
                      {item.text}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeCustomQadrDua(item.id)}
                      aria-label="Delete dua"
                      style={{ color: 'var(--muted-fg)', padding: 4, display: 'inline-flex' }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* View 2b: Authentic Dua Cards */}
        {selected && selected.id !== 'personal' && (
          <div className="no-scrollbar" style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', gap: 10, overflowY: 'auto', paddingBottom: 6 }}>
            {selected.duas.map((dua) => {
              const current = counts[dua.id] ?? 0;
              const isDone = dua.repeat ? current >= dua.repeat : false;
              const isCopied = copiedId === dua.id;
              return (
                <article
                  key={dua.id}
                  className="card"
                  style={{ padding: '14px', display: 'flex', flexDirection: 'column', gap: 8 }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                    <div>
                      <div style={{ fontSize: 13.5, fontWeight: 600 }}>{dua.title}</div>
                      <div style={{ fontSize: 10.5, color: 'var(--amber-text)', fontWeight: 500, marginTop: 1 }}>
                        {dua.source}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopy(
                          dua.id,
                          `${dua.arabic}\n${dua.transliteration}\n"${dua.english}" — ${dua.source}`
                        )
                      }
                      aria-label={`Copy ${dua.title}`}
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: 8,
                        background: 'var(--muted)',
                        color: isCopied ? 'var(--primary)' : 'var(--muted-fg)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      {isCopied ? <Check size={13} /> : <Copy size={13} />}
                    </button>
                  </div>

                  <p
                    className="arabic-text"
                    style={{
                      fontSize: 20,
                      lineHeight: 1.75,
                      textAlign: 'right',
                      direction: 'rtl',
                      color: 'var(--fg)',
                    }}
                  >
                    {dua.arabic}
                  </p>

                  <p style={{ fontSize: 12, color: 'var(--muted-fg)', fontStyle: 'italic', lineHeight: 1.45 }}>
                    {dua.transliteration}
                  </p>

                  <p style={{ fontSize: 12.5, color: 'var(--fg)', lineHeight: 1.45 }}>
                    {dua.english}
                  </p>

                  {dua.repeat && (
                    <button
                      type="button"
                      onClick={() => handleCount(dua.id, dua.repeat!)}
                      style={{
                        alignSelf: 'flex-start',
                        marginTop: 2,
                        padding: '5px 11px',
                        borderRadius: 999,
                        fontSize: 11.5,
                        fontWeight: 600,
                        background: isDone ? 'var(--amber-soft)' : 'var(--primary-soft)',
                        color: isDone ? 'var(--amber-text)' : 'var(--primary)',
                        border: `1px solid ${isDone ? 'var(--amber)' : 'var(--border-subtle)'}`,
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      {isDone ? `Done · ${dua.repeat}×` : `Tap to count · ${current}/${dua.repeat}`}
                    </button>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

