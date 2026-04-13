export type Suit = "spades" | "hearts" | "diamonds" | "clubs";
export type Rank = 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14;

export interface Card {
  suit: Suit;
  rank: Rank;
  id: string;
}

export type PlayerId = 0 | 1 | 2 | 3;
export type TeamId = "A" | "B";

export interface Player {
  id: PlayerId;
  name: string;
  teamId: TeamId;
  isHuman: boolean;
  hand: Card[];
}

export interface TrickCard {
  card: Card;
  playerId: PlayerId;
}

export interface Trick {
  cards: TrickCard[];
  ledSuit: Suit | null;
  winnerId: PlayerId | null;
}

export interface RoundScore {
  teamA: number;
  teamB: number;
}

export type GamePhase =
  | "idle"
  | "dealing"
  | "selectingTrump"
  | "playing"
  | "trickComplete"
  | "roundComplete"
  | "gameOver";

export interface GameState {
  phase: GamePhase;
  players: Player[];
  deck: Card[];
  dealerIdx: PlayerId;
  trumpCallerIdx: PlayerId;
  trumpSuit: Suit | null;
  currentTrick: Trick;
  tricks: Trick[];
  trickCounts: RoundScore;
  roundScores: RoundScore;
  consecutiveTricksTeam: TeamId | null;
  consecutiveTricksCount: number;
  currentPlayerIdx: PlayerId;
  roundWinner: TeamId | null;
  isCourtWin: boolean;
  isGoonCourtWin: boolean;
  roundNumber: number;
  gameWinner: TeamId | null;
}

export const ROUNDS_TO_WIN = 7;

const SUITS: Suit[] = ["spades", "hearts", "diamonds", "clubs"];
const RANKS: Rank[] = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14];

export function createDeck(): Card[] {
  const deck: Card[] = [];
  for (const suit of SUITS) {
    for (const rank of RANKS) {
      deck.push({ suit, rank, id: `${suit}-${rank}` });
    }
  }
  return deck;
}

export function shuffleDeck(deck: Card[]): Card[] {
  const shuffled = [...deck];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = shuffled[i];
    shuffled[i] = shuffled[j];
    shuffled[j] = temp;
  }
  return shuffled;
}

/**
 * Phase 1 deal: deal 5 cards ONLY to the trump caller.
 * Returns the 5 cards for the caller and the remaining 47 cards.
 */
export function dealInitialToTrumpCaller(
  shuffled: Card[],
  trumpCallerIdx: PlayerId
): { callerHand: Card[]; remaining: Card[] } {
  const callerHand = shuffled.slice(0, 5);
  const remaining = shuffled.slice(5);
  return { callerHand, remaining };
}

/**
 * Phase 2 deal: after trump is chosen, deal all 52 cards in batches of 4,
 * starting from the player after the dealer, going clockwise.
 * The trump caller already has 5 cards; others start with 0.
 * Everyone ends up with 13.
 */
export function dealFullHands(
  shuffledDeck: Card[],
  trumpCallerIdx: PlayerId
): Card[][] {
  const hands: Card[][] = [[], [], [], []];
  // trump caller already has 5 cards from phase 1 (first 5 of shuffled)
  hands[trumpCallerIdx] = shuffledDeck.slice(0, 5);

  // The remaining 47 cards are distributed in 4-card batches to all players
  // starting from trumpCallerIdx and rotating.
  // Each player needs to reach 13. Caller needs 8 more, others need 13.
  let idx = 5;
  let cardsNeeded = [0, 0, 0, 0].map((_, i) => (i === trumpCallerIdx ? 8 : 13));
  let maxRounds = 20;

  while (maxRounds-- > 0 && idx < shuffledDeck.length) {
    for (let p = 0; p < 4; p++) {
      const target = (trumpCallerIdx + p) % 4;
      const need = cardsNeeded[target];
      if (need <= 0) continue;
      const batch = Math.min(4, need, shuffledDeck.length - idx);
      for (let c = 0; c < batch; c++) {
        hands[target].push(shuffledDeck[idx++]);
      }
      cardsNeeded[target] -= batch;
    }
  }

  return hands;
}

export function getTeamForPlayer(playerId: PlayerId): TeamId {
  return playerId === 0 || playerId === 2 ? "A" : "B";
}

export function getValidCards(hand: Card[], ledSuit: Suit | null): Card[] {
  if (!ledSuit) return hand;
  const followers = hand.filter((c) => c.suit === ledSuit);
  if (followers.length > 0) return followers;
  return hand;
}

export function determineTrickWinner(
  trick: TrickCard[],
  ledSuit: Suit,
  trumpSuit: Suit
): PlayerId {
  let winner = trick[0];
  for (let i = 1; i < trick.length; i++) {
    const challenger = trick[i];
    const wIsTrump = winner.card.suit === trumpSuit;
    const cIsTrump = challenger.card.suit === trumpSuit;
    if (cIsTrump && !wIsTrump) {
      winner = challenger;
    } else if (cIsTrump && wIsTrump && challenger.card.rank > winner.card.rank) {
      winner = challenger;
    } else if (!cIsTrump && !wIsTrump && challenger.card.suit === ledSuit && challenger.card.rank > winner.card.rank) {
      winner = challenger;
    }
  }
  return winner.playerId;
}

export function getRankDisplay(rank: Rank): string {
  if (rank === 14) return "A";
  if (rank === 13) return "K";
  if (rank === 12) return "Q";
  if (rank === 11) return "J";
  return String(rank);
}

export function getSuitSymbol(suit: Suit): string {
  const map: Record<Suit, string> = {
    spades: "\u2660",
    hearts: "\u2665",
    diamonds: "\u2666",
    clubs: "\u2663",
  };
  return map[suit];
}

export function createInitialGameState(): GameState {
  const players: Player[] = [
    { id: 0, name: "You", teamId: "A", isHuman: true, hand: [] },
    { id: 1, name: "West", teamId: "B", isHuman: false, hand: [] },
    { id: 2, name: "Partner", teamId: "A", isHuman: false, hand: [] },
    { id: 3, name: "East", teamId: "B", isHuman: false, hand: [] },
  ];

  return {
    phase: "idle",
    players,
    deck: [],
    dealerIdx: 3 as PlayerId,
    trumpCallerIdx: 2 as PlayerId,
    trumpSuit: null,
    currentTrick: { cards: [], ledSuit: null, winnerId: null },
    tricks: [],
    trickCounts: { teamA: 0, teamB: 0 },
    roundScores: { teamA: 0, teamB: 0 },
    consecutiveTricksTeam: null,
    consecutiveTricksCount: 0,
    currentPlayerIdx: 0 as PlayerId,
    roundWinner: null,
    isCourtWin: false,
    isGoonCourtWin: false,
    roundNumber: 1,
    gameWinner: null,
  };
}

/**
 * Start a new round:
 * - Advance dealer
 * - Trump caller = player to dealer's right (dealer - 1 mod 4)
 * - Deal 5 cards ONLY to trump caller
 * - Transition to selectingTrump phase
 */
export function startNewRound(state: GameState): GameState {
  const dealerIdx = ((state.dealerIdx + 1) % 4) as PlayerId;
  // Trump caller is to the dealer's right (counter-clockwise = dealer - 1)
  const trumpCallerIdx = ((dealerIdx + 3) % 4) as PlayerId;

  const shuffled = shuffleDeck(createDeck());
  const { callerHand, remaining } = dealInitialToTrumpCaller(shuffled, trumpCallerIdx);

  const players = state.players.map((p) => ({
    ...p,
    hand: p.id === trumpCallerIdx ? callerHand : [],
  }));

  return {
    ...state,
    phase: "dealing",
    players,
    // Store full shuffled deck so we can deal the rest after trump selection
    deck: shuffled,
    dealerIdx,
    trumpCallerIdx,
    trumpSuit: null,
    currentTrick: { cards: [], ledSuit: null, winnerId: null },
    tricks: [],
    trickCounts: { teamA: 0, teamB: 0 },
    consecutiveTricksTeam: null,
    consecutiveTricksCount: 0,
    currentPlayerIdx: trumpCallerIdx,
    roundWinner: null,
    isCourtWin: false,
    isGoonCourtWin: false,
    gameWinner: null,
  };
}

/**
 * Transition from dealing animation to selectingTrump.
 * The trump caller already has their 5 cards; others still have empty hands.
 */
export function afterDealingComplete(state: GameState): GameState {
  return {
    ...state,
    phase: "selectingTrump",
  };
}

/**
 * Trump caller has chosen the trump suit.
 * Now deal the full hands: trump caller gets 8 more (to reach 13), others get 13.
 */
export function selectTrump(state: GameState, suit: Suit): GameState {
  const fullHands = dealFullHands(state.deck, state.trumpCallerIdx);
  const players = state.players.map((p) => ({
    ...p,
    hand: fullHands[p.id],
  }));

  return {
    ...state,
    phase: "playing",
    trumpSuit: suit,
    players,
    deck: [],
    currentPlayerIdx: state.trumpCallerIdx,
  };
}

/**
 * Engine-level validation: returns true if this card is a legal play.
 * The card must be in the player's hand and must follow suit if possible.
 */
export function isLegalPlay(state: GameState, playerId: PlayerId, card: Card): boolean {
  const hand = state.players[playerId].hand;
  if (!hand.some((c) => c.id === card.id)) return false;
  const ledSuit = state.currentTrick.ledSuit;
  if (!ledSuit) return true;
  if (card.suit === ledSuit) return true;
  const canFollowSuit = hand.some((c) => c.suit === ledSuit);
  return !canFollowSuit;
}

export function playCard(state: GameState, playerId: PlayerId, card: Card): GameState {
  if (!isLegalPlay(state, playerId, card)) {
    return state;
  }

  const players = state.players.map((p) => {
    if (p.id !== playerId) return p;
    return { ...p, hand: p.hand.filter((c) => c.id !== card.id) };
  });

  const ledSuit = state.currentTrick.ledSuit ?? card.suit;
  const trickCards: TrickCard[] = [
    ...state.currentTrick.cards,
    { card, playerId },
  ];

  const isTrickComplete = trickCards.length === 4;
  let winnerId: PlayerId | null = null;
  let trickCounts = { ...state.trickCounts };
  let newConsecutiveTeam = state.consecutiveTricksTeam;
  let newConsecutiveCount = state.consecutiveTricksCount;
  let roundWinner: TeamId | null = null;
  let isCourtWin = false;
  let isGoonCourtWin = false;
  let phase: GamePhase = "playing";

  if (isTrickComplete) {
    winnerId = determineTrickWinner(trickCards, ledSuit, state.trumpSuit!);
    const winnerTeam = getTeamForPlayer(winnerId);

    if (winnerTeam === "A") trickCounts.teamA++;
    else trickCounts.teamB++;

    if (newConsecutiveTeam === winnerTeam) {
      newConsecutiveCount++;
    } else {
      newConsecutiveTeam = winnerTeam;
      newConsecutiveCount = 1;
    }

    const winCount = winnerTeam === "A" ? trickCounts.teamA : trickCounts.teamB;

    if (winCount >= 7) {
      roundWinner = winnerTeam;
      phase = "roundComplete";

      if (newConsecutiveCount >= 7) {
        isCourtWin = true;
        const dealerTeam = getTeamForPlayer(state.dealerIdx);
        if (winnerTeam === dealerTeam) {
          isGoonCourtWin = true;
        }
      }
    } else {
      phase = "trickComplete";
    }
  }

  const completedTrick: Trick = { cards: trickCards, ledSuit, winnerId };
  const currentTrick: Trick = isTrickComplete
    ? { cards: [], ledSuit: null, winnerId: null }
    : { cards: trickCards, ledSuit, winnerId: null };

  const tricks = isTrickComplete ? [...state.tricks, completedTrick] : state.tricks;
  const nextPlayerIdx: PlayerId = isTrickComplete
    ? (winnerId as PlayerId)
    : (((playerId + 1) % 4) as PlayerId);

  return {
    ...state,
    phase,
    players,
    currentTrick,
    tricks,
    trickCounts,
    consecutiveTricksTeam: newConsecutiveTeam,
    consecutiveTricksCount: newConsecutiveCount,
    currentPlayerIdx: nextPlayerIdx,
    roundWinner,
    isCourtWin,
    isGoonCourtWin,
  };
}

export function advanceRound(state: GameState): GameState {
  let roundScores = { ...state.roundScores };
  if (state.roundWinner === "A") {
    roundScores.teamA += state.isGoonCourtWin ? 2 : 1;
  } else if (state.roundWinner === "B") {
    roundScores.teamB += state.isGoonCourtWin ? 2 : 1;
  }

  const gameWinner: TeamId | null =
    roundScores.teamA >= ROUNDS_TO_WIN
      ? "A"
      : roundScores.teamB >= ROUNDS_TO_WIN
      ? "B"
      : null;

  if (gameWinner) {
    return {
      ...state,
      phase: "gameOver",
      roundScores,
      gameWinner,
    };
  }

  return startNewRound({
    ...state,
    roundScores,
    roundNumber: state.roundNumber + 1,
  });
}

/** AI chooses the best trump suit from its initial 5 cards. */
export function aiChooseTrump(hand: Card[]): Suit {
  const counts: Record<Suit, number> = { spades: 0, hearts: 0, diamonds: 0, clubs: 0 };
  const highCards: Record<Suit, number> = { spades: 0, hearts: 0, diamonds: 0, clubs: 0 };
  for (const card of hand) {
    counts[card.suit]++;
    if (card.rank >= 11) highCards[card.suit]++;
  }
  const suits: Suit[] = ["spades", "hearts", "diamonds", "clubs"];
  // Prefer suit with most cards; tiebreak by most high cards
  suits.sort((a, b) => {
    if (counts[b] !== counts[a]) return counts[b] - counts[a];
    return highCards[b] - highCards[a];
  });
  return suits[0];
}
