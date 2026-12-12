import { useState } from 'react';
import { Minus, Moon, Plus, RotateCcw, SlidersHorizontal, Sun } from 'lucide-react';
import { usePlanner } from '../context/PlannerContext';
import { BrandMark } from './BrandMark';
import { renderSheet } from '../utils/sheetPortal';

export function AppHeader() {
  const { state, toggleTheme, setCurrentDay, resetToDemo, resetFreshDayOne } = usePlanner();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <header className="app-header">
        <div className="header-brand">
          <BrandMark size={30} />
          <div className="header-wordmark" style={{ justifyContent: 'center' }}>
            <span className="header-wordmark-top" style={{ fontSize: 19 }}>Noora</span>
          </div>
        </div>

        <div className="header-actions">
          <button
            type="button"
            className="icon-btn"
            onClick={toggleTheme}
            title={
              state.themeMode === 'dark'
                ? 'Switch to Daylight Mode'
                : 'Switch to Suhoor Dark Mode'
            }
            aria-label="Toggle Light/Dark Theme"
          >
            {state.themeMode === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>

          <button
            type="button"
            className="icon-btn"
            onClick={() => setMenuOpen(true)}
            title="Demo Reset"
            aria-label="Open Demo Options"
          >
            <SlidersHorizontal size={16} />
          </button>
        </div>
      </header>

      {menuOpen &&
        renderSheet(
          <div
            className="modal-backdrop"
            onClick={() => setMenuOpen(false)}
            role="dialog"
            aria-modal="true"
          >
            <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <RotateCcw size={16} color="var(--muted-fg)" />
                <h3 className="serif-title" style={{ fontSize: 18 }}>
                  Demo Reset
                </h3>
              </div>
              <button
                type="button"
                className="btn-ghost"
                onClick={() => setMenuOpen(false)}
              >
                Done
              </button>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '12px 14px',
                borderRadius: 14,
                background: 'var(--muted)',
                border: '1px solid var(--border)',
              }}
            >
              <div>
                <div style={{ fontSize: 13, fontWeight: 600 }}>Current Ramadan Day</div>
                <div style={{ fontSize: 11, color: 'var(--muted-fg)' }}>
                  Test any day in the month
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <button
                  type="button"
                  className="icon-btn"
                  style={{ width: 28, height: 28, borderRadius: 8 }}
                  onClick={() => setCurrentDay(state.currentDay - 1)}
                  aria-label="Previous Ramadan day"
                >
                  <Minus size={12} />
                </button>
                <span style={{ fontWeight: 700, fontSize: 14, minWidth: 20, textAlign: 'center' }}>
                  {state.currentDay}
                </span>
                <button
                  type="button"
                  className="icon-btn"
                  style={{ width: 28, height: 28, borderRadius: 8 }}
                  onClick={() => setCurrentDay(state.currentDay + 1)}
                  aria-label="Next Ramadan day"
                >
                  <Plus size={12} />
                </button>
              </div>
            </div>

            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                resetToDemo();
                setMenuOpen(false);
              }}
            >
              Restore Day 13 Demo
            </button>
            <button
              type="button"
              className="btn-ghost"
              style={{ width: '100%', padding: '12px 16px' }}
              onClick={() => {
                resetFreshDayOne();
                setMenuOpen(false);
              }}
            >
              Start Fresh (Day 1)
            </button>

            <p
              style={{
                fontSize: 11,
                color: 'var(--muted-fg)',
                textAlign: 'center',
                paddingTop: 2,
              }}
            >
              100% local · No account or cloud tracking
            </p>
            </div>
          </div>
        )}
    </>
  );
}
