/**
 * @file Game.ts
 * @description TypeScript port of the SurlyRouletteUniversal Game model.
 *
 * Original C# source:
 * {@link https://github.com/SubDynamics/SurlyRouletteUniversal/blob/master/SurlyRouletteUniversal/Models/Game.cs}
 *
 * ## Inside Bets
 * | Bet Type            | Payout |
 * |---------------------|--------|
 * | Straight            | 35:1   |
 * | Street              | 11:1   |
 * | Corner              | 8:1    |
 * | Six Line (Dbl St.)  | 5:1    |
 * | Basket              | 11:1   |
 * | Top Line            | 6:1    |
 *
 * ## Outside Bets
 * | Bet Type            | Payout |
 * |---------------------|--------|
 * | 1 to 18 (Manque)    | 1:1    |
 * | 19 to 36 (Passe)    | 1:1    |
 * | Red or Black        | 1:1    |
 * | Even or Odd         | 1:1    |
 * | Dozen Bet           | 2:1    |
 * | Column Bet          | 2:1    |
 *
 * ## Bet Index IDs
 * - **0 – 36**: Face value numbers (37 = double-zero "00")
 * - **38 – 40**: Column bets
 * - **41 – 43**: Dozen bets (1st 12, 2nd 12, 3rd 12)
 * - **44, 45**: Red / Black
 * - **46, 47**: Even / Odd
 * - **49, 50**: 1 to 18 / 19 to 36
 *
 * IDs determine win matching only; payout factors are attached to bet *types*,
 * not to IDs.
 */

// ---------------------------------------------------------------------------
// Bet Payout Factor Constants
// ---------------------------------------------------------------------------

/** Straight-up bet payout factor (35:1). */
export const STRAIGHT = 35 as const;

/** Street bet payout factor (11:1). */
export const STREET = 11 as const;

/** Split bet payout factor (17:1). */
export const SPLIT = 17 as const;

/** Corner (square) bet payout factor (8:1). */
export const SQUARE = 8 as const;

/** Six-line (double street) bet payout factor (5:1). */
export const DOUBLE_STREET = 5 as const;

/** Top-line bet payout factor (6:1). */
export const TOPLINE = 6 as const;

/** Dozen bet payout factor (2:1). */
export const DOZEN = 2 as const;

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

/**
 * A single entry in the player's bet list.
 * @property boardId   - The board index ID being wagered on.
 * @property betAmount - The amount wagered.
 */
export interface BetEntry {
  boardId: number;
  betAmount: number;
}

// ---------------------------------------------------------------------------
// Game Class
// ---------------------------------------------------------------------------

/**
 * Encapsulates all rules and state for a single session of American Roulette.
 *
 * In a future multiplayer version the player properties will be extracted into
 * a dedicated `Player` class.
 */
export class Game {
  // -------------------------------------------------------------------------
  // Static / class-level data
  // -------------------------------------------------------------------------

  /**
   * Wheel pocket sequence in counter-clockwise order.
   * Index 37 represents the double-zero ("00") pocket.
   */
  static readonly numeralSequence: readonly number[] = [
    37, 1, 13, 36, 24, 3, 15, 34, 22, 5, 17, 32, 20, 7, 11,
    30, 26, 9, 28, 0, 2, 14, 35, 23, 4, 16, 33, 21, 6, 18,
    31, 19, 8, 12, 29, 25, 10, 27,
  ] as const;

  /** Total number of standard board positions (1 – 36; does not include 0 or 00). */
  static readonly BOARD_QTY = 36 as const;

  /** Starting wallet amount for a new player. */
  static readonly DEFAULT_WALLET = 500 as const;

  // -------------------------------------------------------------------------
  // Instance state
  // -------------------------------------------------------------------------

  /**
   * Maps each board index to its payout factor.
   * Indices 0 – 37 (straight-up bets) are all initialised to {@link STRAIGHT}.
   * Additional outside-bet indices can be populated as the bet system expands.
   *
   * Array length is 50 to accommodate all current and planned bet index IDs.
   */
  private payouts: number[];

  /** The board index that won on the most recent spin. */
  private winIndex: number;

  // -------------------------------------------------------------------------
  // Player properties
  // (To be moved into a dedicated Player class in a future multiplayer version)
  // -------------------------------------------------------------------------

  /** The player's current chip balance. */
  wallet: number;

  /** The net payout credited to the player after the most recent spin. */
  betPayout: number;

  /**
   * The board index the player has wagered on.
   * Will be replaced with {@link betList} when multi-bet placement is supported.
   */
  betIndex: number;

  /** The chip amount wagered on the current bet. */
  betAmount: number;

  /**
   * Ordered list of all active bets placed by the player.
   * Reserved for a future version that supports placing multiple bets per spin.
   */
  betList: BetEntry[];

  // -------------------------------------------------------------------------
  // Constructor
  // -------------------------------------------------------------------------

  /**
   * Creates a new Game instance and initialises all state to defaults.
   *
   * All straight-up board positions (indices 0 – 37, inclusive) are assigned
   * the {@link STRAIGHT} payout factor (35:1).
   */
  constructor() {
    this.payouts = new Array<number>(50).fill(0);

    // Straight-up positions 0–37 (0, 1–36, and 00) all pay 35:1
    for (let i = 0; i < 38; i++) {
      this.payouts[i] = STRAIGHT;
    }

    this.winIndex = 0;
    this.wallet = Game.DEFAULT_WALLET;
    this.betPayout = 0;
    this.betIndex = 0;
    this.betAmount = 0;
    this.betList = [];
  }

  // -------------------------------------------------------------------------
  // Public methods
  // -------------------------------------------------------------------------

  /**
   * Places a bet for the player.
   *
   * Currently sets a hard-coded demonstration bet on position 36.  A future
   * version will accept `boardId` and `betAmount` parameters, validate the
   * player's balance, and support multi-bet placement via {@link betList}.
   *
   * @todo Accept `boardId` and `betAmount` as parameters.
   * @todo Validate that `betAmount` does not exceed `wallet`.
   * @todo Append to `betList` instead of overwriting `betIndex`.
   */
  placeBet(): void {
    this.betIndex = 36;
    // this.betAmount = 10; // Uncomment to default to a $10 wager
  }

  /**
   * Adds a single bet entry to the bet list.
   *
   * This method is a stub for the planned multi-bet feature; call it with
   * `boardId` and `betAmount` when implementing full bet-list support.
   *
   * @param boardId   - The board index ID to wager on.
   * @param betAmount - The chip amount to wager.
   * @todo Wire up to the bet-placement flow once multi-bet is implemented.
   */
  // Placeholder for future multi-bet support – not yet called from placeBet()
  addBet(boardId: number, betAmount: number): void {
    this.betList.push({ boardId, betAmount });
  }

  /**
   * Executes a spin given a pre-determined winning index.
   *
   * Deducts the current wager from the player's wallet, records the result,
   * and resolves the payout.  In production the winning index would be
   * generated by a verified random number source rather than supplied as a
   * parameter.
   *
   * @param winIndexInput - The board index that the ball lands on.
   */
  spin(winIndexInput: number): void {
    this.wallet -= this.betAmount;
    this.winIndex = winIndexInput;
    this.payout();
  }

  // -------------------------------------------------------------------------
  // Private helpers
  // -------------------------------------------------------------------------

  /**
   * Resolves the payout for the most recently completed spin.
   *
   * Compares `betIndex` against `winIndex`.  On a win the player receives
   * their stake back plus winnings calculated at 35:1.  On a loss `betPayout`
   * is set to zero.
   *
   * @todo Iterate over `betList` to resolve multi-bet payouts.
   * @todo Use `payouts[winIndex]` instead of the hard-coded factor once the
   *       payout map covers all outside bet types.
   */
  private payout(): void {
    const winFactor = 35; // temporary; use payouts[winIndex] when fully wired up

    if (this.betIndex === this.winIndex) {
      this.betPayout = this.betAmount * winFactor;
      this.wallet += this.betAmount * winFactor + this.betAmount;
    } else {
      this.betPayout = 0;
    }
  }
}
