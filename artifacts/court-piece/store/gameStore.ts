import { create } from "zustand";
import {
  GameState,
  GamePhase,
  Card,
  Suit,
  PlayerId,
  createInitialGameState,
  startNewRound,
  afterDealingComplete,
  selectTrump,
  playCard,
  advanceRound,
  aiChooseTrump,
} from "@/engine/gameEngine";
import { getAICardToPlay } from "@/engine/aiPlayer";

interface GameStore extends GameState {
  startGame: () => void;
  selectTrumpSuit: (suit: Suit) => void;
  humanPlayCard: (card: Card) => void;
  nextRound: () => void;
  newGame: () => void;
}

const DEALING_DURATION_MS = 1400;
const AI_TRUMP_DELAY_MS = 900;
const AI_PLAY_DELAY_MS = 750;

let aiTimeout: ReturnType<typeof setTimeout> | null = null;
let dealingTimeout: ReturnType<typeof setTimeout> | null = null;

function clearTimers() {
  if (aiTimeout) { clearTimeout(aiTimeout); aiTimeout = null; }
  if (dealingTimeout) { clearTimeout(dealingTimeout); dealingTimeout = null; }
}

function scheduleAITrump(getState: () => GameStore, set: (s: Partial<GameStore>) => void) {
  aiTimeout = setTimeout(() => {
    const state = getState();
    if (state.phase !== "selectingTrump") return;
    const caller = state.players[state.trumpCallerIdx];
    if (caller.isHuman) return;
    const chosenSuit = aiChooseTrump(caller.hand);
    const nextState = selectTrump(state, chosenSuit);
    set(nextState);
    // After trump selection, all hands are dealt — schedule first AI play if needed
    if (!nextState.players[nextState.currentPlayerIdx].isHuman) {
      scheduleAIPlay(getState, set);
    }
  }, AI_TRUMP_DELAY_MS);
}

function scheduleAIPlay(getState: () => GameStore, set: (s: Partial<GameStore>) => void) {
  if (aiTimeout) clearTimeout(aiTimeout);
  aiTimeout = setTimeout(() => {
    const state = getState();
    if (state.phase !== "playing" && state.phase !== "trickComplete") return;
    const currentPlayer = state.players[state.currentPlayerIdx];
    if (currentPlayer.isHuman) return;

    const card = getAICardToPlay(state, state.currentPlayerIdx);
    const nextState = playCard(state, state.currentPlayerIdx, card);
    set(nextState);

    if (nextState.phase === "trickComplete") {
      // Brief pause to show the completed trick, then continue
      aiTimeout = setTimeout(() => {
        const s = getState();
        if (s.phase === "trickComplete") {
          set({ phase: "playing" as GamePhase });
          const ns = getState();
          if (!ns.players[ns.currentPlayerIdx].isHuman) {
            scheduleAIPlay(getState, set);
          }
        }
      }, 600);
    } else if (nextState.phase === "playing" && !nextState.players[nextState.currentPlayerIdx].isHuman) {
      scheduleAIPlay(getState, set);
    }
  }, AI_PLAY_DELAY_MS);
}

function startDealingFlow(getState: () => GameStore, set: (s: Partial<GameStore>) => void) {
  clearTimers();
  dealingTimeout = setTimeout(() => {
    const state = getState();
    if (state.phase !== "dealing") return;
    const afterDeal = afterDealingComplete(state);
    set(afterDeal);

    // If trump caller is AI, auto-select trump after a brief delay
    if (!afterDeal.players[afterDeal.trumpCallerIdx].isHuman) {
      scheduleAITrump(getState, set);
    }
    // If trump caller is human, the TrumpSelector modal will show up
  }, DEALING_DURATION_MS);
}

export const useGameStore = create<GameStore>((set, get) => ({
  ...createInitialGameState(),

  startGame: () => {
    clearTimers();
    const newState = startNewRound(createInitialGameState());
    set(newState);
    startDealingFlow(get, set);
  },

  selectTrumpSuit: (suit: Suit) => {
    const state = get();
    if (state.phase !== "selectingTrump") return;
    if (!state.players[state.trumpCallerIdx].isHuman) return; // only human can call this
    const nextState = selectTrump(state, suit);
    set(nextState);
    // Check if first player (trump caller) is still current player and needs AI
    if (!nextState.players[nextState.currentPlayerIdx].isHuman) {
      scheduleAIPlay(get, set);
    }
  },

  humanPlayCard: (card: Card) => {
    const state = get();
    if (state.phase !== "playing") return;
    if (state.currentPlayerIdx !== 0) return;

    const nextState = playCard(state, 0 as PlayerId, card);
    set(nextState);

    if (nextState.phase === "trickComplete") {
      aiTimeout = setTimeout(() => {
        const s = get();
        if (s.phase === "trickComplete") {
          set({ phase: "playing" as GamePhase });
          const ns = get();
          if (!ns.players[ns.currentPlayerIdx].isHuman) {
            scheduleAIPlay(get, set);
          }
        }
      }, 600);
      return;
    }

    if (nextState.phase === "playing" && !nextState.players[nextState.currentPlayerIdx].isHuman) {
      scheduleAIPlay(get, set);
    }
  },

  nextRound: () => {
    clearTimers();
    const newState = advanceRound(get());
    set(newState);
    // Only continue dealing if not in game over
    if (newState.phase !== "gameOver") {
      startDealingFlow(get, set);
    }
  },

  newGame: () => {
    clearTimers();
    set(createInitialGameState());
  },
}));
