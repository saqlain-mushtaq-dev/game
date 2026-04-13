import {
  Card,
  Suit,
  PlayerId,
  GameState,
  getValidCards,
} from "./gameEngine";

export function getAICardToPlay(state: GameState, playerId: PlayerId): Card {
  const player = state.players[playerId];
  const hand = player.hand;
  const ledSuit = state.currentTrick.ledSuit;
  const trumpSuit = state.trumpSuit!;
  const validCards = getValidCards(hand, ledSuit);

  if (!ledSuit) {
    return playHighestNonTrump(validCards, trumpSuit) ?? validCards[0];
  }

  const canFollow = validCards.some((c) => c.suit === ledSuit);
  if (canFollow) {
    const followCards = validCards.filter((c) => c.suit === ledSuit);
    const winningCard = getWinningCard(state, followCards, ledSuit, trumpSuit);
    if (winningCard) return winningCard;
    return getLowestCard(followCards);
  }

  const trumpsInHand = hand.filter((c) => c.suit === trumpSuit);
  if (trumpsInHand.length > 0) {
    const currentWinner = getCurrentTrickWinner(state, trumpSuit);
    const winnerTeam = currentWinner
      ? (currentWinner % 2 === playerId % 2 ? "same" : "opponent")
      : null;

    if (winnerTeam !== "same") {
      return getLowestTrumpThatWins(trumpsInHand, state, trumpSuit) ?? getLowestCard(trumpsInHand);
    }
  }

  return getLowestCard(validCards);
}

function getHighestCard(cards: Card[]): Card {
  return cards.reduce((best, c) => (c.rank > best.rank ? c : best), cards[0]);
}

function getLowestCard(cards: Card[]): Card {
  return cards.reduce((lowest, c) => (c.rank < lowest.rank ? c : lowest), cards[0]);
}

function playHighestNonTrump(cards: Card[], trumpSuit: Suit): Card | null {
  const nonTrumps = cards.filter((c) => c.suit !== trumpSuit);
  if (nonTrumps.length === 0) return null;
  return getHighestCard(nonTrumps);
}

function getWinningCard(
  state: GameState,
  cards: Card[],
  ledSuit: Suit,
  trumpSuit: Suit
): Card | null {
  const currentHighRank = getCurrentHighRankInTrick(state, ledSuit, trumpSuit);
  const winners = cards.filter((c) => c.rank > currentHighRank && c.suit === ledSuit);
  if (winners.length === 0) return null;
  return getHighestCard(winners);
}

function getCurrentHighRankInTrick(state: GameState, ledSuit: Suit, trumpSuit: Suit): number {
  let highRank = 0;
  const hasTrump = state.currentTrick.cards.some((tc) => tc.card.suit === trumpSuit);
  for (const tc of state.currentTrick.cards) {
    if (hasTrump && tc.card.suit === trumpSuit) {
      if (tc.card.rank > highRank) highRank = tc.card.rank;
    } else if (!hasTrump && tc.card.suit === ledSuit) {
      if (tc.card.rank > highRank) highRank = tc.card.rank;
    }
  }
  return highRank;
}

function getCurrentTrickWinner(state: GameState, trumpSuit: Suit): number | null {
  if (state.currentTrick.cards.length === 0) return null;
  const ledSuit = state.currentTrick.ledSuit!;
  let winner = state.currentTrick.cards[0];
  for (let i = 1; i < state.currentTrick.cards.length; i++) {
    const ch = state.currentTrick.cards[i];
    const wIsTrump = winner.card.suit === trumpSuit;
    const cIsTrump = ch.card.suit === trumpSuit;
    if (cIsTrump && !wIsTrump) {
      winner = ch;
    } else if (!cIsTrump && !wIsTrump && ch.card.suit === ledSuit && ch.card.rank > winner.card.rank) {
      winner = ch;
    } else if (cIsTrump && wIsTrump && ch.card.rank > winner.card.rank) {
      winner = ch;
    }
  }
  return winner.playerId;
}

function getLowestTrumpThatWins(
  trumpCards: Card[],
  state: GameState,
  trumpSuit: Suit
): Card | null {
  const hasTrumpInTrick = state.currentTrick.cards.some((tc) => tc.card.suit === trumpSuit);
  if (!hasTrumpInTrick) {
    return getLowestCard(trumpCards);
  }
  const highTrumpRank = Math.max(
    ...state.currentTrick.cards
      .filter((tc) => tc.card.suit === trumpSuit)
      .map((tc) => tc.card.rank)
  );
  const winners = trumpCards.filter((c) => c.rank > highTrumpRank);
  if (winners.length === 0) return null;
  return getLowestCard(winners);
}
