/**
 * @file useGame.ts
 * @description Custom hook that exposes the global game context value.
 */

import { useContext } from 'react';
import { GameContext } from './gameContextInstance';
import type { GameContextValue } from './GameContext';

/**
 * Returns the current {@link GameContextValue} from the nearest
 * {@link GameProvider}.
 *
 * @throws {Error} When called outside a `GameProvider`.
 */
export function useGame(): GameContextValue {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used within a GameProvider');
  return ctx;
}
