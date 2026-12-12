import { ChevronLeft, ChevronRight, Loader2, Pause, Play, X } from 'lucide-react';
import { useAudio } from '../context/AudioContext';
import { usePlanner } from '../context/PlannerContext';

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

export function MiniPlayer() {
  const { activeTab, setActiveTab } = usePlanner();
  const {
    activeTrack,
    isPlaying,
    isLoading,
    hasStarted,
    currentTime,
    duration,
    audioPct,
    toggleAudio,
    stepChapter,
    seekTo,
    dismissMiniPlayer,
  } = useAudio();

  if (activeTab === 'ibadah' || (!hasStarted && !isPlaying)) {
    return null;
  }

  return (
    <div className="mini-player" role="region" aria-label="Quran recitation player">
      <div className="mini-player-top">
        <button
          type="button"
          className="mini-player-meta"
          onClick={() => setActiveTab('ibadah')}
          title="Open Worship tab"
        >
          <span className="mini-player-title">{activeTrack.title}</span>
          <span className="mini-player-sub">
            {activeTrack.reciter}
          </span>
        </button>

        <div className="mini-player-controls">
          <button
            type="button"
            className="mini-player-icon"
            onClick={() => stepChapter(-1)}
            aria-label="Previous Surah"
          >
            <ChevronLeft size={15} />
          </button>

          <button
            type="button"
            className="mini-player-play"
            onClick={toggleAudio}
            aria-label={isPlaying ? 'Pause recitation' : 'Play recitation'}
          >
            {isLoading ? (
              <Loader2 size={14} className="spin" />
            ) : isPlaying ? (
              <Pause size={14} />
            ) : (
              <Play size={14} style={{ marginLeft: 1 }} />
            )}
          </button>

          <button
            type="button"
            className="mini-player-icon"
            onClick={() => stepChapter(1)}
            aria-label="Next Surah"
          >
            <ChevronRight size={15} />
          </button>

          <button
            type="button"
            className="mini-player-close"
            onClick={dismissMiniPlayer}
            aria-label="Stop and close mini player"
          >
            <X size={14} />
          </button>
        </div>
      </div>

      <div className="mini-player-seek-row">
        <input
          type="range"
          className="audio-seek"
          min={0}
          max={duration || 1}
          step={1}
          value={Math.min(currentTime, duration || 1)}
          onChange={(e) => seekTo(Number(e.target.value))}
          aria-label="Seek recitation"
          style={{
            background: `linear-gradient(to right, var(--primary) ${audioPct}%, var(--muted) ${audioPct}%)`,
          }}
        />
        <span className="mini-player-time">
          {formatTime(currentTime)} / {duration > 0 ? formatTime(duration) : '--:--'}
        </span>
      </div>
    </div>
  );
}

