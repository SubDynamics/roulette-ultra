/**
 * @file gameContextInstance.ts
 * @description Creates and exports the raw React context object so that
 * `GameContext.tsx` (which exports the provider component) and `useGame.ts`
 * (which exports the consumer hook) can both import it without triggering the
 * `react-refresh/only-export-components` lint rule.
 */

import { createContext } from 'react';
import type { GameContextValue } from './GameContext';

/**
 * The raw React context created by `createContext`.
 * Consumed via {@link useGame} – do not call `useContext` on this directly.
 */
export const GameContext = createContext<GameContextValue | null>(null);
