import { AppHeader } from './components/AppHeader';
import { BackgroundMotifs } from './components/BackgroundMotifs';
import { BottomNav } from './components/BottomNav';
import { MiniPlayer } from './components/MiniPlayer';
import { AudioProvider, useAudio } from './context/AudioContext';
import { PlannerProvider, usePlanner } from './context/PlannerContext';
import { ContinuityScreen } from './screens/ContinuityScreen';
import { IbadahScreen } from './screens/IbadahScreen';
import { QadaScreen } from './screens/QadaScreen';

function AppShell() {
  const { activeTab } = usePlanner();
  const { hasStarted, isPlaying } = useAudio();
  const showMiniPlayer = activeTab !== 'ibadah' && (hasStarted || isPlaying);

  return (
    <div className="app-viewport">
      {/* Left presentation panel (wide desktop only; hidden on mobile/tablet) */}
      <aside className="showcase-side showcase-left" aria-label="About Noora">
        <span className="showcase-eyebrow">Ramadan · For Muslim Women</span>
        <div className="showcase-brand-row">
          <img
            src="/logo-dark.png"
            alt=""
            aria-hidden="true"
            className="showcase-logo"
          />
          <h1 className="showcase-title">Noora</h1>
        </div>
        <p className="showcase-lead">
          Cycle-aware fasting continuity, quiet worship, and smart Qada planning — designed around her rhythm.
        </p>
        <div className="showcase-divider" aria-hidden="true" />
        <span className="showcase-meta">
          BuildGood Ramadan Buildathon · Productivity
        </span>

        <div className="showcase-qr-card">
          <img
            src="/qr-noora.png"
            alt="QR code to open Noora on mobile"
            className="showcase-qr-img"
          />
          <div className="showcase-qr-copy">
            <span className="showcase-qr-title">Try on your phone</span>
            <span className="showcase-qr-sub">Scan to open &amp; install the PWA</span>
          </div>
        </div>
      </aside>

      <div className="iphone-frame">
        {/* Hardware side buttons (desktop showcase only) */}
        <span className="iphone-btn iphone-btn-action" aria-hidden="true" />
        <span className="iphone-btn iphone-btn-vol-up" aria-hidden="true" />
        <span className="iphone-btn iphone-btn-vol-down" aria-hidden="true" />
        <span className="iphone-btn iphone-btn-power" aria-hidden="true" />

        <div className="app-shell">
          {/* Dynamic Island only (desktop showcase) */}
          <div className="iphone-status-bar" aria-hidden="true">
            <span className="iphone-dynamic-island">
              <span className="iphone-camera-lens" />
            </span>
          </div>

          <BackgroundMotifs />
          <AppHeader />
          <main className={`app-content ${showMiniPlayer ? 'with-mini-player' : ''}`} key={activeTab}>
            {activeTab === 'continuity' && <ContinuityScreen />}
            {activeTab === 'ibadah' && <IbadahScreen />}
            {activeTab === 'qada' && <QadaScreen />}
          </main>
          <MiniPlayer />
          <BottomNav />

          <div className="iphone-home-indicator-wrap" aria-hidden="true">
            <span className="iphone-home-indicator" />
          </div>

          {/* In-phone sheet portal root so bottom sheets stay inside the bezel on desktop */}
          <div id="iphone-sheet-root" className="iphone-sheet-root" />
        </div>
      </div>

      {/* Right presentation panel (wide desktop only; hidden on mobile/tablet) */}
      <aside className="showcase-side showcase-right" aria-label="Key features">
        <div className="showcase-feature">
          <span className="showcase-num">01</span>
          <div>
            <h2 className="showcase-feature-title">Unbroken streaks</h2>
            <p className="showcase-feature-desc">
              Exempt and travel days preserve continuity. Only skipped days reset it.
            </p>
          </div>
        </div>

        <div className="showcase-feature">
          <span className="showcase-num">02</span>
          <div>
            <h2 className="showcase-feature-title">Cycle-aware Qada</h2>
            <p className="showcase-feature-desc">
              Auto-schedules make-up fasts around Eid and predicted cycle windows.
            </p>
          </div>
        </div>

        <div className="showcase-feature">
          <span className="showcase-num">03</span>
          <div>
            <h2 className="showcase-feature-title">Exempt worship</h2>
            <p className="showcase-feature-desc">
              Dhikr, authentic duas, Quran audio, Sadaqah, and classical Ask Qaf search.
            </p>
          </div>
        </div>

        <span className="showcase-partners">
          Quran Foundation · LaunchGood · Qaf
        </span>
      </aside>
    </div>
  );
}

export default function App() {
  return (
    <PlannerProvider>
      <AudioProvider>
        <AppShell />
      </AudioProvider>
    </PlannerProvider>
  );
}
