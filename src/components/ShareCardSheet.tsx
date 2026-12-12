import { useEffect, useRef, useState } from 'react';
import { Download, Share2 } from 'lucide-react';
import { usePlanner } from '../context/PlannerContext';
import { renderSheet } from '../utils/sheetPortal';

interface ShareCardSheetProps {
  open: boolean;
  onClose: () => void;
}

export function ShareCardSheet({ open, onClose }: ShareCardSheetProps) {
  const {
    state,
    continuityStreak,
    fastedCount,
    ramadanQadaCount,
    totalQadaOwed,
  } = usePlanner();

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [hideCounts, setHideCounts] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const isDark = state.themeMode === 'dark';

  useEffect(() => {
    if (!open) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 720;
    const H = 900;
    canvas.width = W;
    canvas.height = H;

    // Theme colors
    const bg = isDark ? '#0E1512' : '#FAF7F2';
    const cardBg = isDark ? '#16201C' : '#FFFFFF';
    const warmBg = isDark ? '#1D2823' : '#F6EFE4';
    const fg = isDark ? '#F2EDE4' : '#1F2421';
    const muted = isDark ? '#9AA69F' : '#6E746F';
    const primary = isDark ? '#789985' : '#4F6B5B';
    const amber = isDark ? '#D4A36A' : '#C98F52';
    const border = isDark ? '#25342D' : '#E6DFD5';

    // Background
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Outer framed card
    ctx.fillStyle = cardBg;
    ctx.strokeStyle = border;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(48, 48, W - 96, H - 96, 36);
    ctx.fill();
    ctx.stroke();

    // Brand label (clean typography — stale crescent/olive canvas art removed)
    ctx.fillStyle = muted;
    ctx.font = '600 18px Inter, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('NOORA · FOR MUSLIM WOMEN', W / 2, 168);

    ctx.fillStyle = fg;
    ctx.font = '600 36px "Playfair Display", Georgia, serif';
    ctx.fillText('Ramadan Continuity', W / 2, 224);

    // Hero Streak block
    ctx.fillStyle = warmBg;
    ctx.beginPath();
    ctx.roundRect(96, 286, W - 192, 214, 28);
    ctx.fill();

    ctx.fillStyle = primary;
    ctx.font = '700 88px "Playfair Display", Georgia, serif';
    ctx.fillText(`${continuityStreak}`, W / 2, 392);

    ctx.fillStyle = fg;
    ctx.font = '600 26px Inter, -apple-system, sans-serif';
    ctx.fillText(
      `Day${continuityStreak === 1 ? '' : 's'} Unbroken Streak`,
      W / 2,
      444
    );

    ctx.fillStyle = muted;
    ctx.font = '500 18px Inter, -apple-system, sans-serif';
    ctx.fillText(`Ramadan Day ${state.currentDay} of 30`, W / 2, 476);

    // Stats grid
    if (!hideCounts) {
      const stats = [
        { label: 'Fasted', value: `${fastedCount}` },
        { label: 'Exempt', value: `${ramadanQadaCount}` },
        { label: 'Qada Plan', value: `${totalQadaOwed}` },
      ];
      const boxW = 160;
      const gap = 24;
      const startX = (W - (boxW * 3 + gap * 2)) / 2;
      stats.forEach((s, idx) => {
        const x = startX + idx * (boxW + gap);
        ctx.fillStyle = warmBg;
        ctx.beginPath();
        ctx.roundRect(x, 580, boxW, 118, 22);
        ctx.fill();
        ctx.fillStyle = fg;
        ctx.font = '700 36px "Playfair Display", Georgia, serif';
        ctx.fillText(s.value, x + boxW / 2, 636);
        ctx.fillStyle = muted;
        ctx.font = '500 16px Inter, -apple-system, sans-serif';
        ctx.fillText(s.label, x + boxW / 2, 672);
      });
    } else {
      ctx.fillStyle = warmBg;
      ctx.beginPath();
      ctx.roundRect(96, 580, W - 192, 118, 22);
      ctx.fill();
      ctx.fillStyle = fg;
      ctx.font = '500 22px Inter, -apple-system, sans-serif';
      ctx.fillText('Consistency over perfection.', W / 2, 646);
    }

    // Sadaqah line if logged
    if (state.sadaqahMealsGiven > 0) {
      ctx.fillStyle = amber;
      ctx.font = '600 19px Inter, -apple-system, sans-serif';
      ctx.fillText(
        `${state.sadaqahMealsGiven} Iftar meal${state.sadaqahMealsGiven === 1 ? '' : 's'} shared`,
        W / 2,
        742
      );
    }

    // Footer
    ctx.fillStyle = muted;
    ctx.font = 'italic 20px "Playfair Display", Georgia, serif';
    ctx.fillText('Unbroken continuity. Guilt-free worship.', W / 2, 796);
  }, [open, isDark, hideCounts, continuityStreak, fastedCount, ramadanQadaCount, totalQadaOwed, state.currentDay, state.sadaqahMealsGiven]);

  if (!open) return null;

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `noora-day-${state.currentDay}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setStatusMsg('Saved PNG card.');
  };

  const handleShare = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (!navigator.share) {
      handleDownload();
      return;
    }
    try {
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob((b) => resolve(b), 'image/png')
      );
      if (!blob) {
        handleDownload();
        return;
      }
      const file = new File([blob], `noora-day-${state.currentDay}.png`, {
        type: 'image/png',
      });
      await navigator.share({
        title: 'Noora — For Muslim Women',
        text: `${continuityStreak}-day unbroken Ramadan continuity.`,
        files: [file],
      });
    } catch {
      // User cancelled share or unsupported file share
    }
  };

  return renderSheet(
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 className="serif-title" style={{ fontSize: 18 }}>
            Share Continuity Card
          </h3>
          <button type="button" className="btn-ghost" onClick={onClose}>
            Close
          </button>
        </div>

        <div
          style={{
            borderRadius: 16,
            overflow: 'hidden',
            border: '1px solid var(--border)',
            maxWidth: 280,
            margin: '0 auto',
            width: '100%',
          }}
        >
          <canvas
            ref={canvasRef}
            style={{ width: '100%', height: 'auto', display: 'block' }}
          />
        </div>

        <label
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            fontSize: 12.5,
            color: 'var(--muted-fg)',
            cursor: 'pointer',
          }}
        >
          <input
            type="checkbox"
            checked={hideCounts}
            onChange={(e) => setHideCounts(e.target.checked)}
          />
          <span>Hide exempt / Qada counts (privacy)</span>
        </label>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <button type="button" className="btn-ghost" onClick={handleDownload} style={{ padding: '12px' }}>
            <Download size={15} />
            <span>Save PNG</span>
          </button>
          <button type="button" className="btn-primary" onClick={handleShare} style={{ padding: '12px' }}>
            <Share2 size={15} />
            <span>Share</span>
          </button>
        </div>

        {statusMsg && (
          <p style={{ fontSize: 12, textAlign: 'center', color: 'var(--primary)', fontWeight: 500 }}>
            {statusMsg}
          </p>
        )}
      </div>
    </div>
  );
}

