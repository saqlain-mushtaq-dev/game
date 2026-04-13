import React, { useEffect } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  withDelay,
} from "react-native-reanimated";
import { TeamId, RoundScore, ROUNDS_TO_WIN } from "@/engine/gameEngine";
import { useColors } from "@/hooks/useColors";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

interface GameOverProps {
  gameWinner: TeamId | null;
  roundScores: RoundScore;
  roundNumber: number;
  onNewGame: () => void;
}

export default function GameOver({ gameWinner, roundScores, roundNumber, onNewGame }: GameOverProps) {
  const colors = useColors();
  const scale = useSharedValue(0.6);
  const opacity = useSharedValue(0);
  const trophyScale = useSharedValue(0);

  useEffect(() => {
    Haptics.notificationAsync(
      gameWinner === "A"
        ? Haptics.NotificationFeedbackType.Success
        : Haptics.NotificationFeedbackType.Error
    );
    scale.value = withSpring(1, { damping: 12, stiffness: 130 });
    opacity.value = withTiming(1, { duration: 300 });
    trophyScale.value = withDelay(300, withSpring(1, { damping: 10, stiffness: 160 }));
  }, []);

  const containerStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  const trophyStyle = useAnimatedStyle(() => ({
    transform: [{ scale: trophyScale.value }],
  }));

  const isHumanWin = gameWinner === "A";
  const winColor = isHumanWin ? colors.teamA : colors.teamB;
  const headline = isHumanWin ? "Victory!" : "Defeat";
  const subtext = isHumanWin
    ? "Team A wins the match!"
    : "Team B wins the match!";

  return (
    <View style={[styles.container, { backgroundColor: colors.felt }]}>
      <Animated.View style={[styles.card, { backgroundColor: colors.feltDark, borderColor: winColor }, containerStyle]}>
        <Animated.View style={trophyStyle}>
          <MaterialCommunityIcons
            name={isHumanWin ? "trophy-award" : "emoticon-sad-outline"}
            size={80}
            color={winColor}
          />
        </Animated.View>

        <Text style={[styles.headline, { color: winColor, fontFamily: "Inter_700Bold" }]}>
          {headline}
        </Text>
        <Text style={[styles.subtext, { color: colors.cream, fontFamily: "Inter_400Regular" }]}>
          {subtext}
        </Text>

        <View style={[styles.scoreBoard, { borderColor: colors.border }]}>
          <Text style={[styles.scoreBoardTitle, { color: colors.gold, fontFamily: "Inter_600SemiBold" }]}>
            Final Score
          </Text>

          <View style={styles.scoreRow}>
            <View style={styles.scoreTeam}>
              <View style={[styles.dot, { backgroundColor: colors.teamA }]} />
              <Text style={[styles.teamName, { color: colors.cream, fontFamily: "Inter_500Medium" }]}>
                Team A
              </Text>
            </View>
            <Text style={[styles.scoreValue, { color: colors.teamA, fontFamily: "Inter_700Bold" }]}>
              {roundScores.teamA}
            </Text>
          </View>

          <View style={styles.scoreRow}>
            <View style={styles.scoreTeam}>
              <View style={[styles.dot, { backgroundColor: colors.teamB }]} />
              <Text style={[styles.teamName, { color: colors.cream, fontFamily: "Inter_500Medium" }]}>
                Team B
              </Text>
            </View>
            <Text style={[styles.scoreValue, { color: colors.teamB, fontFamily: "Inter_700Bold" }]}>
              {roundScores.teamB}
            </Text>
          </View>

          <Text style={[styles.roundsPlayed, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
            {roundNumber - 1} rounds played • First to {ROUNDS_TO_WIN} wins
          </Text>
        </View>

        <TouchableOpacity
          style={[styles.newGameBtn, { backgroundColor: colors.gold }]}
          onPress={onNewGame}
          activeOpacity={0.85}
        >
          <Text style={[styles.newGameText, { color: colors.primaryForeground, fontFamily: "Inter_700Bold" }]}>
            Play Again
          </Text>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
  },
  card: {
    width: "100%",
    maxWidth: 340,
    borderRadius: 20,
    borderWidth: 2,
    padding: 32,
    alignItems: "center",
    gap: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.6,
    shadowRadius: 20,
    elevation: 24,
  },
  headline: {
    fontSize: 42,
    fontWeight: "700",
    letterSpacing: 1,
  },
  subtext: {
    fontSize: 16,
    opacity: 0.85,
    textAlign: "center",
  },
  scoreBoard: {
    width: "100%",
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    gap: 10,
    marginTop: 4,
  },
  scoreBoardTitle: {
    fontSize: 12,
    textTransform: "uppercase",
    letterSpacing: 1.5,
    textAlign: "center",
    marginBottom: 4,
  },
  scoreRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  scoreTeam: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  teamName: {
    fontSize: 15,
  },
  scoreValue: {
    fontSize: 28,
    fontWeight: "700",
  },
  roundsPlayed: {
    fontSize: 11,
    textAlign: "center",
    marginTop: 4,
    opacity: 0.7,
  },
  newGameBtn: {
    marginTop: 8,
    paddingVertical: 15,
    paddingHorizontal: 48,
    borderRadius: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  newGameText: {
    fontSize: 18,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
});
