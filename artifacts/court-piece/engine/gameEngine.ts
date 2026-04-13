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
  dealAnimationCards: Array<{ card: Card; targetPlayer: PlayerId; order: number }>;
}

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
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function dealCards(shuffled: Card[]): {
  initialHands: Card[][];
  remainingDeck: Card[];
} {
  const initialHands: Card[][] = [[], [], [], []];
  for (let p = 0; p < 4; p++) {
    for (let c = 0; c < 5; c++) {
      initialHands[p].push(shuffled[p * 5 + c]);
    }
  }
  const remainingDeck = shuffled.slice(20);
  return { initialHands, remainingDeck };
}

export function dealRemainingCards(remainingDeck: Card[], currentHands: Card[][]): Card[][] {
  const hands = currentHands.map((h) => [...h]);
  let idx = 0;
  while (idx < remainingDeck.length) {
    for (let p = 0; p < 4; p++) {
      for (let c = 0; c < 4; c++) {
        if (idx < remainingDeck.length) {
          hands[p].push(remainingDeck[idx++]);
        }
      }
    }
  }
  return hands;
}

export function getTeamForPlayer(playerId: PlayerId): TeamId {
  return playerId === 0 || playerId === 2 ? "A" : "B";
}

export function canFollowSuit(hand: Card[], ledSuit: Suit): boolean {
  return hand.some((c) => c.suit === ledSuit);
}

export function isValidPlay(card: Card, hand: Card[], ledSuit: Suit | null): boolean {
  if (!ledSuit) return true;
  if (card.suit === ledSuit) return true;
  if (!canFollowSuit(hand, ledSuit)) return true;
  return false;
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
    } else if (!cIsTrump && wIsTrump) {
    } else if (challenger.card.suit === winner.card.suit) {
      if (challenger.card.rank > winner.card.rank) {
        winner = challenger;
      }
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
  if (suit === "spades") return "\u2660";
  if (suit === "hearts") return "\u2665";
  if (suit === "diamonds") return "\u2666";
  return "\u2663";
}

export function getSuitColor(suit: Suit): "red" | "black" {
  return suit === "hearts" || suit === "diamonds" ? "red" : "black";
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
    dealerIdx: 3,
    trumpCallerIdx: 2,
    trumpSuit: null,
    currentTrick: { cards: [], ledSuit: null, winnerId: null },
    tricks: [],
    trickCounts: { teamA: 0, teamB: 0 },
    roundScores: { teamA: 0, teamB: 0 },
    consecutiveTricksTeam: null,
    consecutiveTricksCount: 0,
    currentPlayerIdx: 0,
    roundWinner: null,
    isCourtWin: false,
    isGoonCourtWin: false,
    roundNumber: 1,
    dealAnimationCards: [],
  };
}

export function startNewRound(state: GameState): GameState {
  const dealerIdx = ((state.dealerIdx + 1) % 4) as PlayerId;
  const trumpCallerIdx = ((dealerIdx + 3) % 4) as PlayerId;

  const shuffled = shuffleDeck(createDeck());
  const { initialHands, remainingDeck } = dealCards(shuffled);

  const players = state.players.map((p, i) => ({
    ...p,
    hand: initialHands[i],
  }));

  const dealAnimationCards: GameState["dealAnimationCards"] = [];
  let order = 0;
  for (let p = 0; p < 4; p++) {
    for (let c = 0; c < 5; c++) {
      dealAnimationCards.push({
        card: initialHands[p][c],
        targetPlayer: p as PlayerId,
        order: order++,
      });
    }
  }

  return {
    ...state,
    phase: "dealing",
    players,
    deck: remainingDeck,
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
    dealAnimationCards,
  };
}

export function afterDealingComplete(state: GameState): GameState {
  const fullHands = dealRemainingCards(state.deck, state.players.map((p) => p.hand));
  const players = state.players.map((p, i) => ({ ...p, hand: fullHands[i] }));
  return {
    ...state,
    phase: "selectingTrump",
    players,
    deck: [],
    dealAnimationCards: [],
  };
}

export function selectTrump(state: GameState, suit: Suit): GameState {
  return {
    ...state,
    phase: "playing",
    trumpSuit: suit,
    currentPlayerIdx: state.trumpCallerIdx,
  };
}

export function playCard(state: GameState, playerId: PlayerId, card: Card): GameState {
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

  const completedTrick: Trick = {
    cards: trickCards,
    ledSuit,
    winnerId,
  };

  const currentTrick: Trick = isTrickComplete
    ? { cards: [], ledSuit: null, winnerId: null }
    : { cards: trickCards, ledSuit, winnerId: null };

  const tricks = isTrickComplete
    ? [...state.tricks, completedTrick]
    : state.tricks;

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
    const points = state.isGoonCourtWin ? 2 : 1;
    roundScores.teamA += points;
  } else if (state.roundWinner === "B") {
    const points = state.isGoonCourtWin ? 2 : 1;
    roundScores.teamB += points;
  }

  return startNewRound({
    ...state,
    roundScores,
    roundNumber: state.roundNumber + 1,
  });
}
