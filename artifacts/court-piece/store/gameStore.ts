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
  getTeamForPlayer,
} from "@/engine/gameEngine";
import { getAICardToPlay } from "@/engine/aiPlayer";

interface GameStore extends GameState {
  startGame: () => void;
  onDealingComplete: () => void;
  selectTrumpSuit: (suit: Suit) => void;
  humanPlayCard: (card: Card) => void;
  nextRound: () => void;
  aiTurnDelay: number;
}

const DEALING_DURATION_MS = 1600;
const AI_PLAY_DELAY_MS = 800;

let aiTimeout: ReturnType<typeof setTimeout> | null = null;
let dealingTimeout: ReturnType<typeof setTimeout> | null = null;

function scheduleAITurn(getState: () => GameStore, set: (partial: Partial<GameStore>) => void) {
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
      setTimeout(() => {
        const s = getState();
        if (s.phase === "trickComplete") {
          const afterTrick: Partial<GameStore> = { phase: "playing" as GamePhase };
          set(afterTrick);
          const nextS = { ...getState(), phase: "playing" as GamePhase };
          if (!nextS.players[nextS.currentPlayerIdx].isHuman) {
            scheduleAITurn(getState, set);
          }
        }
      }, 700);
      return;
    }

    if (nextState.phase === "playing" && !nextState.players[nextState.currentPlayerIdx].isHuman) {
      scheduleAITurn(getState, set);
    }
  }, AI_PLAY_DELAY_MS);
}

export const useGameStore = create<GameStore>((set, get) => ({
  ...createInitialGameState(),
  aiTurnDelay: AI_PLAY_DELAY_MS,

  startGame: () => {
    if (dealingTimeout) clearTimeout(dealingTimeout);
    if (aiTimeout) clearTimeout(aiTimeout);
    const newState = startNewRound(createInitialGameState());
    set(newState);

    dealingTimeout = setTimeout(() => {
      const afterDeal = afterDealingComplete(get());
      set(afterDeal);
      if (afterDeal.trumpCallerIdx !== 0) {
        scheduleAITurn(get, set);
      }
    }, DEALING_DURATION_MS);
  },

  onDealingComplete: () => {
    if (dealingTimeout) clearTimeout(dealingTimeout);
    const afterDeal = afterDealingComplete(get());
    set(afterDeal);
    if (afterDeal.trumpCallerIdx !== 0) {
      scheduleAITurn(get, set);
    }
  },

  selectTrumpSuit: (suit: Suit) => {
    const nextState = selectTrump(get(), suit);
    set(nextState);
    const currentPlayer = nextState.players[nextState.currentPlayerIdx];
    if (!currentPlayer.isHuman) {
      scheduleAITurn(get, set);
    }
  },

  humanPlayCard: (card: Card) => {
    const state = get();
    if (state.phase !== "playing") return;
    if (state.currentPlayerIdx !== 0) return;

    const nextState = playCard(state, 0 as PlayerId, card);
    set(nextState);

    if (nextState.phase === "trickComplete") {
      setTimeout(() => {
        const s = get();
        if (s.phase === "trickComplete") {
          set({ phase: "playing" as GamePhase });
          const ns = get();
          if (!ns.players[ns.currentPlayerIdx].isHuman) {
            scheduleAITurn(get, set);
          }
        }
      }, 700);
      return;
    }

    if (nextState.phase === "playing" && !nextState.players[nextState.currentPlayerIdx].isHuman) {
      scheduleAITurn(get, set);
    }
  },

  nextRound: () => {
    if (dealingTimeout) clearTimeout(dealingTimeout);
    if (aiTimeout) clearTimeout(aiTimeout);
    const newState = advanceRound(get());
    set(newState);

    dealingTimeout = setTimeout(() => {
      const afterDeal = afterDealingComplete(get());
      set(afterDeal);
      if (afterDeal.trumpCallerIdx !== 0) {
        scheduleAITurn(get, set);
      }
    }, DEALING_DURATION_MS);
  },
}));
