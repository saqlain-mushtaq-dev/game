import React from "react";
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { useGameStore } from "@/store/gameStore";
import { useColors } from "@/hooks/useColors";
import { Card, PlayerId } from "@/engine/gameEngine";

import CardComponent from "@/components/CardComponent";
import PlayerHand from "@/components/PlayerHand";
import TrickArea from "@/components/TrickArea";
import PlayerAvatar from "@/components/PlayerAvatar";
import ScoreBoard from "@/components/ScoreBoard";
import TrumpSelector from "@/components/TrumpSelector";
import RoundResult from "@/components/RoundResult";
import DealAnimation from "@/components/DealAnimation";
import GameOver from "@/components/GameOver";

export default function GameScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const store = useGameStore();

  const isWeb = Platform.OS === "web";
  const topInset = isWeb ? 67 : insets.top;
  const bottomInset = isWeb ? 34 : insets.bottom;

  const {
    phase,
    players,
    currentTrick,
    trickCounts,
    roundScores,
    currentPlayerIdx,
    trumpSuit,
    trumpCallerIdx,
    dealerIdx,
    roundWinner,
    isCourtWin,
    isGoonCourtWin,
    roundNumber,
    gameWinner,
    startGame,
    selectTrumpSuit,
    humanPlayCard,
    nextRound,
    newGame,
  } = store;

  const humanPlayer = players[0];
  const topPlayer = players[2];
  const leftPlayer = players[1];
  const rightPlayer = players[3];

  const isHumanTurn = currentPlayerIdx === 0;
  const trumpCaller = players[trumpCallerIdx];
  const isHumanTrumpCaller = trumpCallerIdx === 0;
  const showTrumpSelector = phase === "selectingTrump" && isHumanTrumpCaller;

  const handleCardPress = (card: Card) => {
    if (phase !== "playing" || currentPlayerIdx !== 0) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    humanPlayCard(card);
  };

  const getTrickCount = (playerId: PlayerId) => {
    const team = players[playerId].teamId;
    return team === "A" ? trickCounts.teamA : trickCounts.teamB;
  };

  if (phase === "gameOver") {
    return (
      <GameOver
        gameWinner={gameWinner}
        roundScores={roundScores}
        roundNumber={roundNumber}
        onNewGame={newGame}
      />
    );
  }

  if (phase === "idle") {
    return (
      <View style={[styles.menuContainer, { backgroundColor: colors.felt }]}>
        <View style={[styles.menuInner, { paddingTop: topInset + 20, paddingBottom: bottomInset + 20 }]}>
          <MaterialCommunityIcons name="cards-playing" size={72} color={colors.gold} />
          <Text style={[styles.gameTitle, { color: colors.gold, fontFamily: "Inter_700Bold" }]}>
            Court Piece
          </Text>
          <Text style={[styles.gameSubtitle, { color: colors.cream, fontFamily: "Inter_400Regular" }]}>
            Rang · Hokm · Single Sir
          </Text>

          <View style={[styles.rulesCard, { backgroundColor: colors.feltDark, borderColor: colors.border }]}>
            <Text style={[styles.rulesTitle, { color: colors.gold, fontFamily: "Inter_600SemiBold" }]}>
              How to Play
            </Text>
            <Text style={[styles.ruleText, { color: colors.cream, fontFamily: "Inter_400Regular" }]}>
              • 2 teams of 2 (Team A: You + Partner)
            </Text>
            <Text style={[styles.ruleText, { color: colors.cream, fontFamily: "Inter_400Regular" }]}>
              • Trump caller selects Rang (trump suit)
            </Text>
            <Text style={[styles.ruleText, { color: colors.cream, fontFamily: "Inter_400Regular" }]}>
              • Follow suit — highest card or trump wins
            </Text>
            <Text style={[styles.ruleText, { color: colors.cream, fontFamily: "Inter_400Regular" }]}>
              • First to 7 tricks wins the round
            </Text>
            <Text style={[styles.ruleText, { color: colors.gold, fontFamily: "Inter_500Medium" }]}>
              • Win 7 in a row = Court! Dealer team = Goon Court!
            </Text>
          </View>

          <View style={styles.teamLegend}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: colors.teamA }]} />
              <Text style={[styles.legendText, { color: colors.cream, fontFamily: "Inter_400Regular" }]}>
                Team A: You + Partner
              </Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: colors.teamB }]} />
              <Text style={[styles.legendText, { color: colors.cream, fontFamily: "Inter_400Regular" }]}>
                Team B: West + East
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={[styles.startBtn, { backgroundColor: colors.gold }]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
              startGame();
            }}
            activeOpacity={0.85}
          >
            <Text style={[styles.startBtnText, { color: colors.primaryForeground, fontFamily: "Inter_700Bold" }]}>
              Deal Cards
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.gameContainer, { backgroundColor: colors.felt }]}>
      <DealAnimation visible={phase === "dealing"} cardCount={20} />

      <TrumpSelector
        visible={showTrumpSelector}
        onSelect={selectTrumpSuit}
        trumpCallerName={trumpCaller?.name ?? ""}
        isHumanCaller={isHumanTrumpCaller}
      />

      <RoundResult
        visible={phase === "roundComplete"}
        roundWinner={roundWinner}
        isCourtWin={isCourtWin}
        isGoonCourtWin={isGoonCourtWin}
        trickCounts={trickCounts}
        roundScores={roundScores}
        onContinue={nextRound}
        roundNumber={roundNumber}
      />

      <View style={[styles.gameBoard, { paddingTop: topInset + 8, paddingBottom: bottomInset + 4 }]}>
        {/* Top player (Partner) */}
        <View style={styles.topSection}>
          <PlayerAvatar
            player={topPlayer}
            isCurrentPlayer={currentPlayerIdx === 2}
            trickCount={trickCounts.teamA}
            cardCount={topPlayer.hand.length}
            position="top"
            isDealer={dealerIdx === 2}
            isTrumpCaller={trumpCallerIdx === 2}
          />
          <View style={styles.topCards}>
            {topPlayer.hand.slice(0, 6).map((card, i) => (
              <View key={card.id} style={[styles.backCardSlot, { marginLeft: i === 0 ? 0 : -22 }]}>
                <CardComponent card={card} faceDown small />
              </View>
            ))}
          </View>
        </View>

        {/* Middle row: Left, Trick, Right */}
        <View style={styles.middleSection}>
          {/* Left player (West) */}
          <View style={styles.sidePlayer}>
            <PlayerAvatar
              player={leftPlayer}
              isCurrentPlayer={currentPlayerIdx === 1}
              trickCount={trickCounts.teamB}
              cardCount={leftPlayer.hand.length}
              position="left"
              isDealer={dealerIdx === 1}
              isTrumpCaller={trumpCallerIdx === 1}
            />
            <View style={styles.sideCards}>
              {leftPlayer.hand.slice(0, 5).map((card, i) => (
                <View key={card.id} style={{ marginTop: i === 0 ? 0 : -36 }}>
                  <CardComponent card={card} faceDown small />
                </View>
              ))}
            </View>
          </View>

          {/* Center trick + score */}
          <View style={styles.centerSection}>
            <TrickArea
              trickCards={currentTrick.cards}
              trumpSuit={trumpSuit}
              phase={phase}
            />
            <View style={styles.scoreWrapper}>
              <ScoreBoard
                trickCounts={trickCounts}
                roundScores={roundScores}
                roundNumber={roundNumber}
              />
            </View>
          </View>

          {/* Right player (East) */}
          <View style={styles.sidePlayer}>
            <PlayerAvatar
              player={rightPlayer}
              isCurrentPlayer={currentPlayerIdx === 3}
              trickCount={trickCounts.teamB}
              cardCount={rightPlayer.hand.length}
              position="right"
              isDealer={dealerIdx === 3}
              isTrumpCaller={trumpCallerIdx === 3}
            />
            <View style={styles.sideCards}>
              {rightPlayer.hand.slice(0, 5).map((card, i) => (
                <View key={card.id} style={{ marginTop: i === 0 ? 0 : -36 }}>
                  <CardComponent card={card} faceDown small />
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* Bottom: Human player */}
        <View style={styles.bottomSection}>
          <View style={styles.humanAvatarRow}>
            <PlayerAvatar
              player={humanPlayer}
              isCurrentPlayer={isHumanTurn}
              trickCount={trickCounts.teamA}
              cardCount={humanPlayer.hand.length}
              position="top"
              isDealer={dealerIdx === 0}
              isTrumpCaller={trumpCallerIdx === 0}
            />
          </View>
          <PlayerHand
            hand={humanPlayer.hand}
            ledSuit={currentTrick.ledSuit}
            isCurrentPlayer={isHumanTurn}
            onCardPress={handleCardPress}
            phase={phase}
            trumpSuit={trumpSuit}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  menuContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  menuInner: {
    alignItems: "center",
    gap: 16,
    paddingHorizontal: 24,
    width: "100%",
    maxWidth: 400,
  },
  gameTitle: {
    fontSize: 40,
    fontWeight: "700",
    letterSpacing: 2,
  },
  gameSubtitle: {
    fontSize: 15,
    opacity: 0.8,
    letterSpacing: 1,
  },
  rulesCard: {
    width: "100%",
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
    gap: 6,
  },
  rulesTitle: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 4,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  ruleText: {
    fontSize: 13,
    lineHeight: 20,
  },
  teamLegend: {
    gap: 6,
    width: "100%",
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  legendText: {
    fontSize: 13,
  },
  startBtn: {
    marginTop: 8,
    paddingVertical: 16,
    paddingHorizontal: 48,
    borderRadius: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  startBtnText: {
    fontSize: 18,
    fontWeight: "700",
    letterSpacing: 1,
  },

  gameContainer: {
    flex: 1,
  },
  gameBoard: {
    flex: 1,
    paddingHorizontal: 8,
    gap: 4,
  },
  topSection: {
    alignItems: "center",
    gap: 4,
  },
  topCards: {
    flexDirection: "row",
    alignItems: "center",
  },
  backCardSlot: {
    zIndex: 1,
  },
  middleSection: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sidePlayer: {
    alignItems: "center",
    gap: 6,
    flex: 0,
    width: 60,
  },
  sideCards: {
    alignItems: "center",
  },
  centerSection: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  scoreWrapper: {
    alignItems: "center",
  },
  bottomSection: {
    alignItems: "center",
    gap: 4,
  },
  humanAvatarRow: {
    alignItems: "center",
  },
});
