/**
 * @file App.tsx
 * @description Root application component.  Wraps the full game screen inside
 * a {@link GameProvider} and composes the masthead, wheel, betting board, and
 * HUD into a single landscape layout.
 */

import { GameProvider } from './components/GameContext';
import { GameMasthead } from './components/GameMasthead';
import { RouletteWheel } from './components/RouletteWheel';
import { BettingBoard } from './components/BettingBoard';
import { GameHUD } from './components/GameHUD';
import feltBg from './assets/FeltTexture_green.jpg';
import './App.scss';

/**
 * Full game screen layout.
 *
 * ```
 * ┌──────────────────────────────────────────────────┐
 * │                 GameMasthead                     │
 * ├──────────────┬───────────────────────────────────┤
 * │              │                                   │
 * │ RouletteWheel│         BettingBoard               │
 * │              │                                   │
 * ├──────────────┴───────────────────────────────────┤
 * │                    GameHUD                       │
 * └──────────────────────────────────────────────────┘
 * ```
 */
function GameScreen() {
  return (
    <div className="game-screen">
      <GameMasthead />

      <main
        className="game-main"
        style={{ backgroundImage: `url(${feltBg})` }}
      >
        <section className="game-main__wheel" aria-label="Roulette wheel">
          <RouletteWheel />
        </section>

        <section className="game-main__board" aria-label="Betting board">
          <BettingBoard />
        </section>
      </main>

      <GameHUD />
    </div>
  );
}

/**
 * Application root – mounts the {@link GameProvider} and renders
 * {@link GameScreen}.
 */
function App() {
  return (
    <GameProvider>
      <GameScreen />
    </GameProvider>
  );
}

export default App;

