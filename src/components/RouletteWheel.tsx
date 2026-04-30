/**
 * @file RouletteWheel.tsx
 * @description Renders the animated American roulette wheel using layered
 * assets.  The inner rotor spins via a CSS `transform: rotate()` transition;
 * SVG text labels show each pocket number in `Game.numeralSequence` order.
 */

import { useEffect, useRef, useState } from 'react';
import { Game } from '../game/Game';
import { useGame } from './useGame';
import { RED_NUMBERS } from '../game/rouletteHelpers';
import wheelBG from '../assets/RouletteWheelBG.png';
import wheelSpinner from '../assets/RouletteSpinner.png';
import wheelCenter from '../assets/RouletteWheelCenter.png';
import wheelTint from '../assets/RouletteWheelTint.png';
import wheelBall from '../assets/RouletteBall.png';
import './RouletteWheel.scss';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const POCKET_COUNT = 38;
/** Degrees occupied by each pocket on the wheel. */
const DEG_PER_POCKET = 360 / POCKET_COUNT;
/** Total duration of the wheel spin animation in milliseconds. */
const SPIN_DURATION_MS = 4000;
/** Number of full extra rotations added for visual impact. */
const EXTRA_ROTATIONS = 8;

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Returns the CSS colour for a given pocket number.
 *
 * @param num - Pocket number (0–37; 37 represents "00").
 */
function pocketColour(num: number): string {
  if (num === 0 || num === 37) return '#005a00';
  return RED_NUMBERS.has(num) ? '#8b0000' : '#111111';
}

// ---------------------------------------------------------------------------
// NumberLabels (SVG overlay)
// ---------------------------------------------------------------------------

/** Dimensions used for the SVG viewBox and label placement. */
const SVG_HALF = 200;

/**
 * SVG overlay that renders one text label per pocket, rotated radially so
 * each number is readable from the outer rim.
 */
function NumberLabels() {
  return (
    <svg
      className="roulette-wheel__numbers"
      viewBox={`${-SVG_HALF} ${-SVG_HALF} ${SVG_HALF * 2} ${SVG_HALF * 2}`}
      aria-hidden="true"
    >
      {Game.numeralSequence.map((num, i) => {
        const pocketAngleDeg = i * DEG_PER_POCKET;
        const colour = pocketColour(num);
        const labelRadius = SVG_HALF * 0.73;
        const arcRadius = SVG_HALF * 0.86;
        const halfArc = DEG_PER_POCKET / 2 - 0.5; // slight gap between pockets

        // Arc path for pocket background stripe
        const toRad = (d: number) => (d * Math.PI) / 180;
        const startDeg = pocketAngleDeg - halfArc - 90;
        const endDeg = pocketAngleDeg + halfArc - 90;
        const x1 = arcRadius * Math.cos(toRad(startDeg));
        const y1 = arcRadius * Math.sin(toRad(startDeg));
        const x2 = arcRadius * Math.cos(toRad(endDeg));
        const y2 = arcRadius * Math.sin(toRad(endDeg));

        // Label position
        const labelDeg = pocketAngleDeg - 90;
        const lx = labelRadius * Math.cos(toRad(labelDeg));
        const ly = labelRadius * Math.sin(toRad(labelDeg));

        const displayNum = num === 37 ? '00' : String(num);

        return (
          <g key={num}>
            {/* Coloured arc strip */}
            <path
              d={`M 0 0 L ${x1} ${y1} A ${arcRadius} ${arcRadius} 0 0 1 ${x2} ${y2} Z`}
              fill={colour}
              stroke="rgba(0,0,0,0.4)"
              strokeWidth={0.5}
            />
            {/* Number label */}
            <text
              x={lx}
              y={ly}
              transform={`rotate(${pocketAngleDeg}, ${lx}, ${ly})`}
              textAnchor="middle"
              dominantBaseline="central"
              className="roulette-wheel__number-text"
              fill="white"
              fontSize={num >= 10 ? 10 : 11}
              fontWeight="bold"
            >
              {displayNum}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

/**
 * Animated roulette wheel.
 *
 * Listens to the global `isSpinning` flag via {@link useGame}; when a spin
 * starts it calculates the target rotation angle for the winning pocket and
 * applies a CSS transition, then dispatches `SPIN_COMPLETE` when the
 * animation finishes.
 */
export function RouletteWheel() {
  const { state, dispatch } = useGame();

  /** Current CSS rotation applied to the rotor layer (monotonically increasing). */
  const [rotorDeg, setRotorDeg] = useState(0);

  /** Whether the CSS transition is currently active. */
  const [isAnimating, setIsAnimating] = useState(false);

  /** Tracks the accumulated rotor degrees across multiple spins. */
  const accumulatedDeg = useRef(0);

  /** Whether `SPIN_COMPLETE` has already been dispatched for the current spin. */
  const completedRef = useRef(false);

  useEffect(() => {
    if (!state.isSpinning || state.winIndex === null) return;

    completedRef.current = false;

    const pocketIdx = Game.numeralSequence.indexOf(state.winIndex);
    // Offset so the winning pocket aligns with the 12 o'clock marker
    const targetOffset = pocketIdx * DEG_PER_POCKET;
    const totalDeg =
      accumulatedDeg.current +
      EXTRA_ROTATIONS * 360 +
      (360 - (targetOffset % 360));

    accumulatedDeg.current = totalDeg;

    setIsAnimating(true);
    setRotorDeg(totalDeg);

    const timer = setTimeout(() => {
      if (!completedRef.current) {
        completedRef.current = true;
        setIsAnimating(false);
        dispatch({ type: 'SPIN_COMPLETE' });
      }
    }, SPIN_DURATION_MS + 100);

    return () => clearTimeout(timer);
  }, [state.isSpinning, state.winIndex, dispatch]);

  return (
    <div className="roulette-wheel">
      <div className="roulette-wheel__frame">
        {/* Layer 1 – static outer bowl */}
        <img
          src={wheelBG}
          className="roulette-wheel__bg"
          alt="Roulette wheel"
          draggable={false}
        />

        {/* Layer 2 – spinning rotor (number ring + inner disc) */}
        <div
          className="roulette-wheel__rotor"
          style={{
            transform: `rotate(${rotorDeg}deg)`,
            transition: isAnimating
              ? `transform ${SPIN_DURATION_MS}ms cubic-bezier(0.12, 0.8, 0.18, 1.0)`
              : 'none',
          }}
        >
          <img
            src={wheelSpinner}
            className="roulette-wheel__spinner"
            alt=""
            draggable={false}
          />
          <NumberLabels />
        </div>

        {/* Layer 3 – static centre cap */}
        <img
          src={wheelCenter}
          className="roulette-wheel__center"
          alt=""
          draggable={false}
        />

        {/* Layer 4 – gloss / tint overlay (static) */}
        <img
          src={wheelTint}
          className="roulette-wheel__tint"
          alt=""
          draggable={false}
        />

        {/* Layer 5 – ball */}
        <img
          src={wheelBall}
          className={`roulette-wheel__ball${state.isSpinning ? ' roulette-wheel__ball--spinning' : ''}`}
          alt=""
          draggable={false}
        />
      </div>
    </div>
  );
}
