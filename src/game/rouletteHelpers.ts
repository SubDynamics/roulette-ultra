/**
 * @file rouletteHelpers.ts
 * @description Pure utility functions for resolving American roulette bets.
 * Kept separate from GameContext so the context file can remain a
 * component-only module (required by the react-refresh ESLint rule).
 */

// ---------------------------------------------------------------------------
// Red-pocket set
// ---------------------------------------------------------------------------

/** Set of red pocket numbers in American roulette. */
export const RED_NUMBERS = new Set([
  1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36,
]);

// ---------------------------------------------------------------------------
// Bet-resolution helpers
// ---------------------------------------------------------------------------

/**
 * Returns `true` when the bet placed on `boardId` wins given `winIndex`.
 *
 * Outside-bet IDs follow the mapping defined in `Game.ts`:
 * - 38–40  Column bets (bottom / middle / top row → 2:1)
 * - 41–43  Dozen bets (1st / 2nd / 3rd 12 → 2:1)
 * - 44     Red (1:1)
 * - 45     Black (1:1)
 * - 46     Even (1:1)
 * - 47     Odd (1:1)
 * - 49     1 to 18 (1:1)
 * - 50     19 to 36 (1:1)
 *
 * @param boardId  - The bet position ID.
 * @param winIndex - The board index of the winning pocket (0–37).
 */
export function doesBetWin(boardId: number, winIndex: number): boolean {
  // Straight-up bets
  if (boardId <= 37) return boardId === winIndex;

  // Outside bets lose on 0 (index 0) and 00 (index 37)
  if (winIndex === 0 || winIndex === 37) return false;

  const n = winIndex;

  switch (boardId) {
    case 38: return n % 3 === 1;           // Column 1: 1,4,7,…,34
    case 39: return n % 3 === 2;           // Column 2: 2,5,8,…,35
    case 40: return n % 3 === 0;           // Column 3: 3,6,9,…,36
    case 41: return n >= 1 && n <= 12;     // 1st 12
    case 42: return n >= 13 && n <= 24;    // 2nd 12
    case 43: return n >= 25 && n <= 36;    // 3rd 12
    case 44: return RED_NUMBERS.has(n);    // Red
    case 45: return !RED_NUMBERS.has(n);   // Black
    case 46: return n % 2 === 0;           // Even
    case 47: return n % 2 !== 0;           // Odd
    case 49: return n >= 1 && n <= 18;     // 1 to 18
    case 50: return n >= 19 && n <= 36;    // 19 to 36
    default:  return false;
  }
}

/**
 * Returns the payout multiplier for a given bet position ID.
 *
 * @param boardId - The bet position ID.
 * @returns Payout factor: 35 for straight-up, 2 for dozen/column, 1 for even-money.
 */
export function getPayoutFactor(boardId: number): number {
  if (boardId <= 37) return 35;
  if (boardId >= 38 && boardId <= 43) return 2;
  return 1;
}
