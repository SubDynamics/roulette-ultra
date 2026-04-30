import { describe, it, expect, beforeEach } from 'vitest';
import {
  Game,
  STRAIGHT,
  SPLIT,
  STREET,
  SQUARE,
  DOUBLE_STREET,
  TOPLINE,
  DOZEN,
} from './Game';

describe('Payout factor constants', () => {
  it('STRAIGHT pays 35:1', () => expect(STRAIGHT).toBe(35));
  it('SPLIT pays 17:1', () => expect(SPLIT).toBe(17));
  it('STREET pays 11:1', () => expect(STREET).toBe(11));
  it('SQUARE pays 8:1', () => expect(SQUARE).toBe(8));
  it('DOUBLE_STREET pays 5:1', () => expect(DOUBLE_STREET).toBe(5));
  it('TOPLINE pays 6:1', () => expect(TOPLINE).toBe(6));
  it('DOZEN pays 2:1', () => expect(DOZEN).toBe(2));
});

describe('Game.numeralSequence', () => {
  it('contains 38 entries', () => {
    expect(Game.numeralSequence).toHaveLength(38);
  });

  it('starts with 37 (double-zero pocket)', () => {
    expect(Game.numeralSequence[0]).toBe(37);
  });

  it('contains every number from 0 to 37 exactly once', () => {
    const sorted = [...Game.numeralSequence].sort((a, b) => a - b);
    const expected = Array.from({ length: 38 }, (_, i) => i);
    expect(sorted).toEqual(expected);
  });
});

describe('Game constructor', () => {
  let game: Game;

  beforeEach(() => {
    game = new Game();
  });

  it('initialises wallet to DEFAULT_WALLET (500)', () => {
    expect(game.wallet).toBe(Game.DEFAULT_WALLET);
    expect(game.wallet).toBe(500);
  });

  it('initialises betPayout to 0', () => {
    expect(game.betPayout).toBe(0);
  });

  it('initialises betIndex to 0', () => {
    expect(game.betIndex).toBe(0);
  });

  it('initialises betAmount to 0', () => {
    expect(game.betAmount).toBe(0);
  });

  it('initialises betList as an empty array', () => {
    expect(game.betList).toEqual([]);
  });
});

describe('Game.placeBet', () => {
  it('sets betIndex to 36', () => {
    const game = new Game();
    game.placeBet();
    expect(game.betIndex).toBe(36);
  });
});

describe('Game.spin – winning bet', () => {
  it('deducts the bet amount from the wallet before payout', () => {
    const game = new Game();
    game.betIndex = 7;
    game.betAmount = 10;
    const walletBefore = game.wallet; // 500
    game.spin(7); // win
    // wallet = walletBefore - betAmount + betAmount * 35 + betAmount
    const expected = walletBefore - 10 + 10 * 35 + 10;
    expect(game.wallet).toBe(expected);
  });

  it('sets betPayout to betAmount × 35 on a win', () => {
    const game = new Game();
    game.betIndex = 7;
    game.betAmount = 10;
    game.spin(7);
    expect(game.betPayout).toBe(350);
  });
});

describe('Game.spin – losing bet', () => {
  it('deducts the bet amount from the wallet on a loss', () => {
    const game = new Game();
    game.betIndex = 7;
    game.betAmount = 10;
    game.spin(8); // loss
    expect(game.wallet).toBe(490);
  });

  it('sets betPayout to 0 on a loss', () => {
    const game = new Game();
    game.betIndex = 7;
    game.betAmount = 10;
    game.spin(8);
    expect(game.betPayout).toBe(0);
  });
});

describe('Game.spin – zero (0) pocket', () => {
  it('handles landing on 0 correctly', () => {
    const game = new Game();
    game.betIndex = 0;
    game.betAmount = 20;
    game.spin(0);
    expect(game.betPayout).toBe(20 * 35);
    expect(game.wallet).toBe(500 - 20 + 20 * 35 + 20);
  });
});

describe('Game.spin – double-zero (37) pocket', () => {
  it('handles landing on 37 (00) correctly', () => {
    const game = new Game();
    game.betIndex = 37;
    game.betAmount = 5;
    game.spin(37);
    expect(game.betPayout).toBe(5 * 35);
  });
});

describe('Game constants', () => {
  it('BOARD_QTY is 36', () => expect(Game.BOARD_QTY).toBe(36));
  it('DEFAULT_WALLET is 500', () => expect(Game.DEFAULT_WALLET).toBe(500));
});
