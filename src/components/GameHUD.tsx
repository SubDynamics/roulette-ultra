/**
 * @file GameHUD.tsx
 * @description Bottom control bar containing the SPIN button, chip selector
 * strip, and the Clear Marker / Reset Bets action buttons.
 */

import { useGame } from './useGame';
import chip005 from '../assets/chip005.png';
import chip010 from '../assets/chip010.png';
import chip025 from '../assets/chip025.png';
import chip100 from '../assets/chip100.png';
import './GameHUD.scss';

// ---------------------------------------------------------------------------
// Chip data
// ---------------------------------------------------------------------------

/** Available chip denominations and their asset paths. */
const CHIPS = [
  { amount: 5,   src: chip005, alt: '$5 chip'   },
  { amount: 10,  src: chip010, alt: '$10 chip'  },
  { amount: 25,  src: chip025, alt: '$25 chip'  },
  { amount: 100, src: chip100, alt: '$100 chip' },
] as const;

// ---------------------------------------------------------------------------
// ChipSelector
// ---------------------------------------------------------------------------

/**
 * Strip of four clickable chip images for selecting the active denomination.
 *
 * The currently selected chip is highlighted with a bright ring.
 */
function ChipSelector() {
  const { state, dispatch } = useGame();

  return (
    <div className="chip-selector" role="radiogroup" aria-label="Chip denomination">
      {CHIPS.map(({ amount, src, alt }) => (
        <button
          key={amount}
          type="button"
          className={`chip-btn${state.selectedChip === amount ? ' chip-btn--active' : ''}`}
          onClick={() => dispatch({ type: 'SET_CHIP', amount })}
          aria-label={alt}
          aria-pressed={state.selectedChip === amount}
        >
          <img src={src} alt={alt} draggable={false} />
        </button>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// GameHUD
// ---------------------------------------------------------------------------

/**
 * Bottom heads-up display bar.
 *
 * Contains:
 * - SPIN button (disabled when no bets are placed or a spin is in progress)
 * - A "2 to 1" denomination label
 * - {@link ChipSelector} strip
 * - Clear Marker button (removes the most-recently-placed bet)
 * - Reset Bets button (clears all active bets)
 */
export function GameHUD() {
  const { state, dispatch, spin } = useGame();

  const canSpin  = state.totalBet > 0 && !state.isSpinning;
  const canClear = !state.isSpinning && state.lastBetBoardId !== null;
  const canReset = !state.isSpinning && state.totalBet > 0;

  return (
    <div className="game-hud">
      {/* SPIN button */}
      <button
        type="button"
        className="spin-btn"
        onClick={spin}
        disabled={!canSpin}
        aria-label="Spin the wheel"
      >
        SPIN
      </button>

      {/* Denomination label */}
      <span className="hud-label">2 to 1</span>

      {/* Chip selector */}
      <ChipSelector />

      {/* Action buttons */}
      <div className="hud-actions">
        <button
          type="button"
          className="hud-btn"
          onClick={() => dispatch({ type: 'CLEAR_LAST_MARKER' })}
          disabled={!canClear}
        >
          Clear Marker
        </button>
        <button
          type="button"
          className="hud-btn"
          onClick={() => dispatch({ type: 'CLEAR_BETS' })}
          disabled={!canReset}
        >
          Reset Bets
        </button>
      </div>
    </div>
  );
}
