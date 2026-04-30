# Roulette Ultra – Project Plan

Proposed GitHub issues for completing the mobile casino roulette game.  
Issues are listed in rough implementation order; later issues may depend on earlier ones.

---

## 1 – Project Scaffolding & Tooling ✅ *Done in this PR*

**Labels:** `setup` `chore`

Set up the Vite + React + TypeScript project with the required minimum package versions, ESLint, Sass, and Vitest. Configure build, lint, and test scripts. Add `.gitignore` for build artifacts.

**Acceptance criteria:**
- `npm run build` succeeds with zero errors
- `npm run lint` reports zero violations
- `npm test` passes all tests

---

## 2 – Game Logic TypeScript Port ✅ *Done in this PR*

**Labels:** `game-logic` `typescript`

Port `Game.cs` from SurlyRouletteUniversal to `src/game/Game.ts` with full JSDoc. Include a matching vitest test suite (`Game.test.ts`).

**Acceptance criteria:**
- All payout constants match the C# originals
- `Game` class exposes `placeBet()`, `spin()`, and `addBet()`
- `wallet` and `betPayout` update correctly on win and loss
- 24 unit tests pass

---

## 3 – Expand Game Logic: Multi-Bet Support

**Labels:** `game-logic` `enhancement`

Replace the single `betIndex / betAmount` pair with full `betList` support so players can place multiple bets per spin.

**Acceptance criteria:**
- `placeBet(boardId, betAmount)` validates balance and appends to `betList`
- `spin()` resolves every entry in `betList` independently
- Net payout and wallet balance reflect all active bets
- Unit tests cover win+loss combinations across multiple simultaneous bets

---

## 4 – Expand Game Logic: Outside Bets

**Labels:** `game-logic` `enhancement`

Implement the full payout map for outside-bet index IDs as defined in `Game.cs` comments:

| Index | Bet Type         | Payout |
|-------|-----------------|--------|
| 38–40 | Column bets     | 2:1    |
| 41–43 | Dozen bets      | 2:1    |
| 44    | Red             | 1:1    |
| 45    | Black           | 1:1    |
| 46    | Even            | 1:1    |
| 47    | Odd             | 1:1    |
| 49    | 1 to 18         | 1:1    |
| 50    | 19 to 36        | 1:1    |

Add a `resolveOutsideBet(winNumber: number, betId: number): boolean` helper.

**Acceptance criteria:**
- `payouts` array fully populated for indices 0–50
- All outside-bet win/loss conditions covered by unit tests

---

## 5 – Split, Street, Corner, and Top-Line Bet Types

**Labels:** `game-logic` `enhancement`

Introduce inside-bet types beyond straight-up:

- **Split** (17:1) – two adjacent numbers
- **Street** (11:1) – three-number row
- **Corner** (8:1) – four-number square
- **Six-Line** (5:1) – two adjacent rows
- **Top Line** (6:1) – 0/00/1/2/3

Add a `BetType` enum and extend `BetEntry` with a `type` field.

**Acceptance criteria:**
- `BetEntry` carries a `BetType` and the set of covered board indexes
- Payout factor is derived from `BetType`, not from the board index alone
- Unit tests for each new bet type

---

## 6 – Roulette Wheel Component

**Labels:** `ui` `component`

Build a React component (`RouletteWheel`) that renders the spinning wheel using the provided assets (`RouletteWheelBG.png`, `RouletteWheelCenter.png`, `RouletteWheelTint.png`, `RouletteSpinner.png`, `RouletteBall.png`).

The wheel must:
- Display numbered pockets in the order defined by `Game.numeralSequence`
- Animate a spin via CSS keyframes (Sass) and settle on the winning pocket
- Accept `winIndex` as a prop and calculate the final rotation angle

**Acceptance criteria:**
- Wheel renders all 38 pocket positions correctly
- Spin animation plays on `spin()` call and halts at the correct pocket
- Component is fully responsive for mobile viewport (375 × 812 px)

---

## 7 – Betting Board Component

**Labels:** `ui` `component`

Build a `BettingBoard` React component rendering the American roulette layout (numbers 1–36 arranged in a 3×12 grid, plus 0 and 00), with outside-bet zones below.

Each cell must:
- Display the number and apply red/black/green colour from Sass variables
- Accept and display chip markers when a bet is placed on it
- Emit an `onBetPlaced(boardId, betAmount)` callback on tap/click

**Acceptance criteria:**
- All 38 number cells and all outside-bet zones are present and tappable
- Cell colours match standard American roulette layout
- Placing a bet shows the chip image at the correct cell

---

## 8 – Chip Selector Component

**Labels:** `ui` `component`

Build a `ChipSelector` strip showing the four chip denominations ($5, $10, $25, $100) using `chip005.png`, `chip010.png`, `chip025.png`, `chip100.png`.

**Acceptance criteria:**
- Tapping a chip selects it as the active denomination
- Active chip is visually highlighted
- Selected denomination is passed to `BettingBoard` for bet placement

---

## 9 – Wallet & HUD Component

**Labels:** `ui` `component`

Build a heads-up display (`GameHUD`) showing:
- Current wallet balance
- Last bet amount
- Last payout amount
- Spin and Clear buttons

**Acceptance criteria:**
- Wallet balance updates in real time after each spin
- Payout is shown prominently (green for win, grey for zero)
- Buttons are disabled when no bet is placed or a spin is in progress

---

## 10 – Game State Management (Context / Reducer)

**Labels:** `game-logic` `state-management`

Introduce a `GameContext` using React `useReducer` to hold the canonical game state and connect `Game.ts` logic to the UI.

Actions to implement: `PLACE_BET`, `REMOVE_BET`, `CLEAR_BETS`, `SPIN`, `PAYOUT_COMPLETE`.

**Acceptance criteria:**
- All UI components read from and dispatch to `GameContext`
- No prop-drilling beyond one level
- State transitions are tested with vitest + React Testing Library

---

## 11 – Main Game Screen Layout

**Labels:** `ui` `layout`

Compose the full single-screen game layout:

```
┌─────────────────────┐
│     RouletteMasthead│
│    (RouletteWheel)  │
│  [BettingBoard]     │
│  [ChipSelector]     │
│  [GameHUD]          │
└─────────────────────┘
```

Apply `feltBackground.jpg` or `FeltTexture_green.jpg` as the background. Use `MedulaOne-Regular.ttf` for display text.

**Acceptance criteria:**
- Layout fits iPhone SE (375 × 667 px) without horizontal scroll
- All sub-components visible without scrolling on a standard mobile viewport

---

## 12 – Splash Screen & Branding

**Labels:** `ui` `branding`

Build a `SplashScreen` component shown on first load for 2–3 seconds, using `SplashScreen.png` and `Logo.png`. Transition to the main game screen via a fade animation.

**Acceptance criteria:**
- Splash displays for ≥ 2 seconds
- Smooth fade-out to the game screen
- No flash of unstyled content

---

## 13 – Sound Effects Integration

**Labels:** `ui` `enhancement`

Add Web Audio API hooks for:
- Ball spin sound (looped during wheel animation)
- Win chime
- Chip placement click

**Acceptance criteria:**
- Sounds play at appropriate game events
- Audio can be muted via a toggle in `GameHUD`

---

## 14 – Persistent Wallet (localStorage)

**Labels:** `enhancement`

Persist `wallet` balance across sessions using `localStorage`. Provide a "Reset Wallet" option in settings.

**Acceptance criteria:**
- Wallet value survives a hard page refresh
- Wallet resets to `DEFAULT_WALLET` (500) when the player chooses to reset

---

## 15 – End-to-End Tests (Playwright)

**Labels:** `testing` `qa`

Add Playwright e2e tests covering the happy path:

1. App loads → splash screen displayed
2. Player selects a chip denomination
3. Player taps a number on the betting board
4. Player taps Spin
5. Wheel animates and settles on a number
6. Wallet and payout update correctly

**Acceptance criteria:**
- Tests run in CI on every PR
- All scenarios pass on Chrome mobile emulation (375 × 812 px)

---

## 16 – CI / CD Pipeline

**Labels:** `ci` `devops`

Add a GitHub Actions workflow (`.github/workflows/ci.yml`) that runs on every PR:

1. `npm ci`
2. `npm run lint`
3. `npm test -- --run`
4. `npm run build`

Add a separate deployment workflow for GitHub Pages or Netlify.

**Acceptance criteria:**
- All four CI steps pass on a clean checkout
- A successful merge to `main` triggers a preview deployment

---

*Last updated: 2026-04-30*
