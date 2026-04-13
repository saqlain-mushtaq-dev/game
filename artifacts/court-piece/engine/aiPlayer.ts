import {
  Card,
  Suit,
  PlayerId,
  GameState,
  getValidCards,
} from "./gameEngine";

/**
 * MVP AI heuristic (exact spec):
 * 1. If leading a trick: play highest non-trump card; if all trump, play highest trump.
 * 2. If following suit: play the highest card of that suit.
 * 3. If unable to follow suit: play the lowest trump card.
 * 4. If no trump either: discard the lowest card.
 */
export function getAICardToPlay(state: GameState, playerId: PlayerId): Card {
  const hand = state.players[playerId].hand;
  const ledSuit = state.currentTrick.ledSuit;
  const trumpSuit = state.trumpSuit!;

  // Leading the trick
  if (!ledSuit) {
    const nonTrumps = hand.filter((c) => c.suit !== trumpSuit);
    if (nonTrumps.length > 0) {
      return getHighestCard(nonTrumps);
    }
    return getHighestCard(hand);
  }

  // Following suit: play highest card of the led suit
  const followers = hand.filter((c) => c.suit === ledSuit);
  if (followers.length > 0) {
    return getHighestCard(followers);
  }

  // Cannot follow suit: play lowest trump
  const trumps = hand.filter((c) => c.suit === trumpSuit);
  if (trumps.length > 0) {
    return getLowestCard(trumps);
  }

  // No trump either: discard lowest card
  return getLowestCard(hand);
}

function getHighestCard(cards: Card[]): Card {
  return cards.reduce((best, c) => (c.rank > best.rank ? c : best), cards[0]);
}

function getLowestCard(cards: Card[]): Card {
  return cards.reduce((lowest, c) => (c.rank < lowest.rank ? c : lowest), cards[0]);
}
