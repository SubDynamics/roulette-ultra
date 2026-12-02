/**
 * @file GameContext.tsx
 * @description Global game state managed with `useReducer`.
 *
 * Supported actions: PLACE_BET, CLEAR_MARKER, CLEAR_LAST_MARKER,
 * CLEAR_BETS, SET_CHIP, SPIN_START, SPIN_COMPLETE.
 *
 * Bet-resolution helpers live in `../game/rouletteHelpers` and the raw
 * context object lives in `./gameContextInstance` so that this file only
 * exports the `GameProvider` component (required by react-refresh ESLint rule).
 */

import {
  useReducer,
  useCallback,
} from 'react';
import type { ReactNode } from 'react';
import { Game } from '../game/Game';
import { doesBetWin, getPayoutFactor } from '../game/rouletteHelpers';
import { GameContext } from './gameContextInstance';

// ---------------------------------------------------------------------------
// State & action types
// ---------------------------------------------------------------------------

/** The canonical game state shared across all UI components. */
export interface GameState {
  /** The player's current chip balance. */
  wallet: number;
  /** Map of boardId → total chips wagered on that position. */
  bets: Record<number, number>;
  /** Sum of all active bet amounts. */
  totalBet: number;
  /** Payout credited to the player after the most recent spin. */
  payout: number;
  /** Currently selected chip denomination (5 | 10 | 25 | 100). */
  selectedChip: number;
  /** True while the wheel spin animation is in progress. */
  isSpinning: boolean;
  /** Board index of the winning pocket (`null` before first spin). */
  winIndex: number | null;
  /** Board ID of the most recently placed bet (for Clear Marker). */
  lastBetBoardId: number | null;
}

/** Union of all dispatchable game actions. */
export type GameAction =
  | { type: 'PLACE_BET'; boardId: number }
  | { type: 'CLEAR_MARKER'; boardId: number }
  | { type: 'CLEAR_LAST_MARKER' }
  | { type: 'CLEAR_BETS' }
  | { type: 'SET_CHIP'; amount: number }
  | { type: 'SPIN_START'; winIndex: number }
  | { type: 'SPIN_COMPLETE' };

// ---------------------------------------------------------------------------
// Reducer
// ---------------------------------------------------------------------------

const initialState: GameState = {
  wallet: Game.DEFAULT_WALLET,
  bets: {},
  totalBet: 0,
  payout: 0,
  selectedChip: 10,
  isSpinning: false,
  winIndex: null,
  lastBetBoardId: null,
};

/**
 * Pure reducer that updates game state in response to dispatched actions.
 *
 * @param state  - Current game state.
 * @param action - Dispatched action.
 * @returns New game state.
 */
function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'PLACE_BET': {
      if (state.isSpinning) return state;
      const current = state.bets[action.boardId] ?? 0;
      return {
        ...state,
        bets: { ...state.bets, [action.boardId]: current + state.selectedChip },
        totalBet: state.totalBet + state.selectedChip,
        lastBetBoardId: action.boardId,
      };
    }

    case 'CLEAR_MARKER': {
      if (state.isSpinning) return state;
      const removed = state.bets[action.boardId] ?? 0;
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { [action.boardId]: _gone, ...rest } = state.bets;
      return {
        ...state,
        bets: rest,
        totalBet: Math.max(0, state.totalBet - removed),
        lastBetBoardId:
          state.lastBetBoardId === action.boardId ? null : state.lastBetBoardId,
      };
    }

    case 'CLEAR_LAST_MARKER': {
      if (state.isSpinning || state.lastBetBoardId === null) return state;
      const bid = state.lastBetBoardId;
      const amount = state.bets[bid] ?? 0;
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { [bid]: _gone, ...rest } = state.bets;
      return {
        ...state,
        bets: rest,
        totalBet: Math.max(0, state.totalBet - amount),
        lastBetBoardId: null,
      };
    }

    case 'CLEAR_BETS': {
      if (state.isSpinning) return state;
      return { ...state, bets: {}, totalBet: 0, lastBetBoardId: null };
    }

    case 'SET_CHIP':
      return { ...state, selectedChip: action.amount };

    case 'SPIN_START': {
      if (state.totalBet === 0 || state.isSpinning) return state;
      return {
        ...state,
        isSpinning: true,
        winIndex: action.winIndex,
        wallet: state.wallet - state.totalBet,
        payout: 0,
      };
    }

    case 'SPIN_COMPLETE': {
      if (!state.isSpinning || state.winIndex === null) return state;
      let newPayout = 0;
      let walletBack = 0;
      for (const [key, amount] of Object.entries(state.bets)) {
        const bid = Number(key);
        if (doesBetWin(bid, state.winIndex)) {
          const factor = getPayoutFactor(bid);
          newPayout += amount * factor;
          walletBack += amount * (factor + 1); // winnings + stake returned
        }
      }
      return {
        ...state,
        isSpinning: false,
        payout: newPayout,
        wallet: state.wallet + walletBack,
        bets: {},
        totalBet: 0,
        lastBetBoardId: null,
      };
    }

    default:
      return state;
  }
}

// ---------------------------------------------------------------------------
// Context
// ---------------------------------------------------------------------------

/** Value exposed by {@link GameContext}. */
export interface GameContextValue {
  /** The current game state. */
  state: GameState;
  /** Dispatch a {@link GameAction} to update state. */
  dispatch: React.Dispatch<GameAction>;
  /**
   * Initiates a spin with a random winning pocket.
   * No-op when `totalBet === 0` or a spin is already in progress.
   */
  spin: () => void;
}

// ---------------------------------------------------------------------------
// Provider
// ---------------------------------------------------------------------------

/**
 * Wraps the game screen and supplies global game state via context.
 *
 * @param children - Child React nodes that can call `useGame`.
 */
export function GameProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(gameReducer, initialState);

  const spin = useCallback(() => {
    if (state.totalBet === 0 || state.isSpinning) return;
    const winIndex = Math.floor(Math.random() * 38);
    dispatch({ type: 'SPIN_START', winIndex });
  }, [state.totalBet, state.isSpinning]);

  return (
    <GameContext.Provider value={{ state, dispatch, spin }}>
      {children}
    </GameContext.Provider>
  );
}
