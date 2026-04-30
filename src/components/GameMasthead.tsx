/**
 * @file GameMasthead.tsx
 * @description Header bar showing the Surly Roulette logo and the Wallet /
 * Total Bet / Payout readout.
 */

import { useGame } from './useGame';
import mastheadImg from '../assets/RouletteMasthead.jpg';
import './GameMasthead.scss';

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

/**
 * A single labelled numeric readout in the HUD header (e.g. "Wallet").
 *
 * @param label - Short descriptive label displayed above the value.
 * @param value - Numeric value to display.
 * @param gold  - When `true` the value renders in gold; otherwise green.
 */
function StatDisplay({
  label,
  value,
  gold = false,
}: {
  label: string;
  value: number;
  gold?: boolean;
}) {
  return (
    <div className="stat-display">
      <span className="stat-display__label">{label}</span>
      <span className={`stat-display__value${gold ? ' stat-display__value--gold' : ''}`}>
        {value}
      </span>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

/**
 * Masthead header that spans the top of the game screen.
 *
 * Renders the branded masthead image on the left and the live Wallet,
 * Total Bet, and Payout figures on the right.
 */
export function GameMasthead() {
  const { state } = useGame();

  return (
    <header className="game-masthead">
      <img
        src={mastheadImg}
        alt="Surly Roulette"
        className="game-masthead__logo"
        draggable={false}
      />

      <div className="game-masthead__stats">
        <StatDisplay label="Wallet" value={state.wallet} gold />
        <StatDisplay label="Total Bet" value={state.totalBet} gold />
        <StatDisplay label="Payout" value={state.payout} />
      </div>
    </header>
  );
}
