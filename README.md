# Roulette Ultra

A mobile-first casino roulette game built with React, TypeScript, Vite, and Sass.

## Features

- American Roulette rules (0 and 00)
- Straight-up inside bets (35:1 payout)
- Expandable to all inside and outside bet types (see [PLAN.md](./PLAN.md))
- Wheel pocket sequence matches the SurlyRouletteUniversal reference implementation
- Visual assets from the [SurlyRouletteUniversal](https://github.com/SubDynamics/SurlyRouletteUniversal) project

## Tech Stack

| Tool         | Version  |
|--------------|----------|
| React        | 19.2.0   |
| TypeScript   | 5.9.3    |
| Vite         | 7.3.2    |
| Sass         | 1.99.0   |
| ESLint       | 9.39.1   |
| Vitest       | 4.0.18   |

## Getting Started

```bash
npm install
npm run dev       # start development server
```

## Available Scripts

| Script              | Description                              |
|---------------------|------------------------------------------|
| `npm run dev`       | Start Vite development server            |
| `npm run build`     | Type-check and build for production      |
| `npm run preview`   | Preview the production build locally     |
| `npm run lint`      | Run ESLint                               |
| `npm test`          | Run Vitest unit tests (watch mode)       |
| `npm test -- --run` | Run Vitest once (CI mode)                |

## Project Structure

```
src/
  assets/          # Visual assets from SurlyRouletteUniversal
  game/
    Game.ts        # TypeScript port of Game.cs (rules & logic)
    Game.test.ts   # Unit tests for Game.ts
  App.tsx          # Root component (placeholder)
  main.tsx         # Entry point
```

## Development Roadmap

See [PLAN.md](./PLAN.md) for the full list of proposed issues.

