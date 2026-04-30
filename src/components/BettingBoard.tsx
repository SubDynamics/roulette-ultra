/**
 * @file BettingBoard.tsx
 * @description American roulette betting layout.
 *
 * Layout (left → right):
 *   • "0" cell spanning all three number rows
 *   • 3 × 12 number grid (top row: 3,6,…,36; mid: 2,5,…,35; bot: 1,4,…,34)
 *   • "2 to 1" column-bet buttons on the right
 *
 * Below the number grid:
 *   • Dozen bets (1st 12 / 2nd 12 / 3rd 12)
 *   • Outside bets (1 to 18, Even, Red, Black, Odd, 19 to 36)
 *
 * Each number cell emits PLACE_BET on left-click and CLEAR_MARKER on
 * right-click.  A chip marker is displayed when a bet exists on that cell.
 */

import { useGame } from './useGame';
import { RED_NUMBERS } from '../game/rouletteHelpers';
import chipMarker from '../assets/ChipMarker.png';
import smallLogo from '../assets/SmallLogo.png';
import './BettingBoard.scss';

// ---------------------------------------------------------------------------
// Board layout data
// ---------------------------------------------------------------------------

/** The three rows of the number grid, top to bottom. */
const BOARD_ROWS: readonly (readonly number[])[] = [
  [3, 6, 9, 12, 15, 18, 21, 24, 27, 30, 33, 36],  // top row   → column bet 40
  [2, 5, 8, 11, 14, 17, 20, 23, 26, 29, 32, 35],  // middle row → column bet 39
  [1, 4, 7, 10, 13, 16, 19, 22, 25, 28, 31, 34],  // bottom row → column bet 38
] as const;

/** Board IDs for the three column (2-to-1) bets, aligned with BOARD_ROWS. */
const COLUMN_BET_IDS = [40, 39, 38] as const;

/** Dozen bet definitions. */
const DOZEN_BETS = [
  { id: 41, label: '1st 12' },
  { id: 42, label: '2nd 12' },
  { id: 43, label: '3rd 12' },
] as const;

/** Outside bet definitions (1-to-1 row below the dozens). */
const OUTSIDE_BETS = [
  { id: 49, label: '1 to 18',  isRed: false, isBlack: false },
  { id: 46, label: 'Even',     isRed: false, isBlack: false },
  { id: 44, label: '',         isRed: true,  isBlack: false }, // Red
  { id: 45, label: '',         isRed: false, isBlack: true  }, // Black
  { id: 47, label: 'Odd',      isRed: false, isBlack: false },
  { id: 50, label: '19 to 36', isRed: false, isBlack: false },
] as const;

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Determines the pocket colour class for a given number.
 *
 * @param num - Board number (1–36).
 * @returns `'red'` | `'black'` | `'green'`.
 */
function numColour(num: number): 'red' | 'black' | 'green' {
  if (num === 0 || num === 37) return 'green';
  return RED_NUMBERS.has(num) ? 'red' : 'black';
}

// ---------------------------------------------------------------------------
// ChipMarkerOverlay
// ---------------------------------------------------------------------------

/**
 * Displays a chip graphic with the bet amount when a wager exists on a cell.
 *
 * @param amount - Total amount wagered on this position (0 = hidden).
 */
function ChipMarkerOverlay({ amount }: { amount: number }) {
  if (!amount) return null;
  return (
    <div className="chip-marker">
      <img src={chipMarker} alt="" className="chip-marker__img" draggable={false} />
      <span className="chip-marker__amount">{amount}</span>
    </div>
  );
}

// ---------------------------------------------------------------------------
// NumberCell
// ---------------------------------------------------------------------------

/**
 * A single numbered pocket cell on the betting board.
 *
 * @param num     - The roulette number (1–36) or 0 / 37 for zero pockets.
 * @param boardId - Board index ID used for bet placement (equals `num` for
 *                  standard numbers; 37 for the "00" pocket).
 * @param bet     - Current wager amount on this cell (may be undefined).
 */
function NumberCell({
  num,
  boardId,
  bet,
}: {
  num: number;
  boardId: number;
  bet?: number;
}) {
  const { dispatch } = useGame();
  const colour = numColour(num);
  const label = num === 37 ? '00' : String(num);

  /** Places a chip on left-click. */
  function handleClick() {
    dispatch({ type: 'PLACE_BET', boardId });
  }

  /** Removes all chips from this cell on right-click. */
  function handleContextMenu(e: React.MouseEvent) {
    e.preventDefault();
    if (bet) dispatch({ type: 'CLEAR_MARKER', boardId });
  }

  return (
    <button
      type="button"
      className={`board-cell board-cell--number board-cell--${colour}`}
      onClick={handleClick}
      onContextMenu={handleContextMenu}
      aria-label={`Bet on ${label}`}
    >
      <span className="board-cell__label">{label}</span>
      <ChipMarkerOverlay amount={bet ?? 0} />
    </button>
  );
}

// ---------------------------------------------------------------------------
// OutsideBetCell
// ---------------------------------------------------------------------------

/**
 * An outside-bet cell (dozen, column, even-money).
 *
 * @param boardId  - Bet position ID.
 * @param label    - Text label to display.
 * @param bet      - Current wager on this cell.
 * @param isRed    - When true, renders with the red gorilla icon.
 * @param isBlack  - When true, renders with the black gorilla icon.
 * @param className - Additional CSS class name(s).
 */
function OutsideBetCell({
  boardId,
  label,
  bet,
  isRed = false,
  isBlack = false,
  className = '',
}: {
  boardId: number;
  label: string;
  bet?: number;
  isRed?: boolean;
  isBlack?: boolean;
  className?: string;
}) {
  const { dispatch } = useGame();

  function handleClick() {
    dispatch({ type: 'PLACE_BET', boardId });
  }

  function handleContextMenu(e: React.MouseEvent) {
    e.preventDefault();
    if (bet) dispatch({ type: 'CLEAR_MARKER', boardId });
  }

  const cellClass = [
    'board-cell',
    'board-cell--outside',
    isRed ? 'board-cell--outside-red' : '',
    isBlack ? 'board-cell--outside-black' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      type="button"
      className={cellClass}
      onClick={handleClick}
      onContextMenu={handleContextMenu}
      aria-label={
        isRed ? 'Bet on Red' : isBlack ? 'Bet on Black' : `Bet on ${label}`
      }
    >
      {(isRed || isBlack) ? (
        <img
          src={smallLogo}
          alt={isRed ? 'Red' : 'Black'}
          className="board-cell__logo"
          draggable={false}
        />
      ) : (
        <span className="board-cell__label">{label}</span>
      )}
      <ChipMarkerOverlay amount={bet ?? 0} />
    </button>
  );
}

// ---------------------------------------------------------------------------
// BettingBoard
// ---------------------------------------------------------------------------

/**
 * The full American roulette betting table layout.
 *
 * Renders the 0 pocket, 3×12 number grid, column-bet buttons, dozen bets,
 * and outside bets.  Chip markers appear on any cell that has an active wager.
 */
export function BettingBoard() {
  const { state } = useGame();

  /** Returns the bet amount on a given board ID, or 0. */
  const bet = (id: number) => state.bets[id] ?? 0;

  return (
    <div className="betting-board">
      {/* ── Zero cell ───────────────────────────────────────────── */}
      <div className="betting-board__zero-col">
        <NumberCell num={0} boardId={0} bet={bet(0)} />
      </div>

      {/* ── Number grid (3 rows × 12 columns) ───────────────────── */}
      <div className="betting-board__grid">
        {BOARD_ROWS.map((row, rowIdx) => (
          <div key={rowIdx} className="betting-board__row">
            {row.map((num) => (
              <NumberCell
                key={num}
                num={num}
                boardId={num}
                bet={bet(num)}
              />
            ))}
          </div>
        ))}

        {/* ── Dozen bets ──────────────────────────────────────── */}
        <div className="betting-board__dozens">
          {DOZEN_BETS.map(({ id, label }) => (
            <OutsideBetCell key={id} boardId={id} label={label} bet={bet(id)} />
          ))}
        </div>

        {/* ── Outside bets ────────────────────────────────────── */}
        <div className="betting-board__outside">
          {OUTSIDE_BETS.map(({ id, label, isRed, isBlack }) => (
            <OutsideBetCell
              key={id}
              boardId={id}
              label={label}
              bet={bet(id)}
              isRed={isRed}
              isBlack={isBlack}
            />
          ))}
        </div>
      </div>

      {/* ── Column (2-to-1) bets ────────────────────────────────── */}
      <div className="betting-board__columns">
        {COLUMN_BET_IDS.map((colId) => (
          <OutsideBetCell
            key={colId}
            boardId={colId}
            label="2 to 1"
            bet={bet(colId)}
            className="board-cell--2to1"
          />
        ))}
      </div>
    </div>
  );
}
