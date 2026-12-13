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
    const bg = isDark ? '#0D1411' : '#F2ECE1';
    const cardBg = isDark ? '#151F1B' : '#FFFDFA';
    const warmBg = isDark ? 'rgba(27, 39, 34, 0.88)' : 'rgba(237, 227, 211, 0.90)';
    const fg = isDark ? '#F4EFE6' : '#1A211D';
    const muted = isDark ? '#A9B6AF' : '#4B544F';
    const primary = isDark ? '#7FA58E' : '#385747';
    const amber = isDark ? '#D8A56C' : '#BD7B38';
    const border = isDark ? '#24332C' : 'rgba(30, 45, 36, 0.16)';

    let cancelled = false;
    const treeImg = new Image();
    const logoImg = new Image();

    const drawCard = () => {
      if (cancelled) return;

      // Background
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Outer framed card
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(48, 48, W - 96, H - 96, 36);
      ctx.fillStyle = cardBg;
      ctx.fill();
      ctx.clip();

      // Subtle olive-tree top wash (fades smoothly into cardBg)
      if (treeImg.complete && treeImg.naturalWidth > 0) {
        const cardW = W - 96;
        const artH = 390;
        const scale = Math.max(cardW / treeImg.naturalWidth, artH / treeImg.naturalHeight);
        const drawW = treeImg.naturalWidth * scale;
        const drawH = treeImg.naturalHeight * scale;
        const drawX = 48 + (cardW - drawW) / 2;
        const drawY = 48 + (artH - drawH) * 0.35;

        ctx.save();
        ctx.globalAlpha = isDark ? 0.32 : 0.38;
        ctx.drawImage(treeImg, drawX, drawY, drawW, drawH);
        ctx.restore();

        const fade = ctx.createLinearGradient(0, 48, 0, 48 + artH);
        fade.addColorStop(0, isDark ? 'rgba(21, 31, 27, 0.18)' : 'rgba(255, 253, 250, 0.12)');
        fade.addColorStop(0.55, isDark ? 'rgba(21, 31, 27, 0.72)' : 'rgba(255, 253, 250, 0.68)');
        fade.addColorStop(1, cardBg);
        ctx.fillStyle = fade;
        ctx.fillRect(48, 48, cardW, artH + 2);
      }

      ctx.restore();

      // Crisp border stroke
      ctx.strokeStyle = border;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(48, 48, W - 96, H - 96, 36);
      ctx.stroke();

      // Small centered Noora logo mark
      if (logoImg.complete && logoImg.naturalWidth > 0) {
        const logoSize = 56;
        ctx.drawImage(logoImg, (W - logoSize) / 2, 92, logoSize, logoSize);
      }

      // Brand label
      ctx.fillStyle = muted;
      ctx.font = '600 17px Inter, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('NOORA · FOR MUSLIM WOMEN', W / 2, 182);

      ctx.fillStyle = fg;
      ctx.font = '600 36px "Playfair Display", Georgia, serif';
      ctx.fillText('Ramadan Continuity', W / 2, 234);

      // Hero Streak block
      ctx.fillStyle = warmBg;
      ctx.beginPath();
      ctx.roundRect(96, 294, W - 192, 214, 28);
      ctx.fill();

      ctx.fillStyle = primary;
      ctx.font = '700 88px "Playfair Display", Georgia, serif';
      ctx.fillText(`${continuityStreak}`, W / 2, 400);

      ctx.fillStyle = fg;
      ctx.font = '600 26px Inter, -apple-system, sans-serif';
      ctx.fillText(
        `Day${continuityStreak === 1 ? '' : 's'} Unbroken Streak`,
        W / 2,
        452
      );

      ctx.fillStyle = muted;
      ctx.font = '500 18px Inter, -apple-system, sans-serif';
      ctx.fillText(`Ramadan Day ${state.currentDay} of 30`, W / 2, 484);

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
    };

    // Draw immediately, then redraw smoothly as local art loads
    drawCard();
    treeImg.onload = drawCard;
    logoImg.onload = drawCard;
    treeImg.src = isDark ? '/sanctuary/dark-stage2.jpg' : '/sanctuary/light-stage2.jpg';
    logoImg.src = isDark ? '/logo-dark.png' : '/logo-light.png';

    return () => {
      cancelled = true;
    };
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

