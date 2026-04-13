import React, { useRef, useEffect } from "react";
import {
  Animated,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { TeamId, RoundScore } from "@/engine/gameEngine";
import { useColors } from "@/hooks/useColors";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

interface RoundResultProps {
  visible: boolean;
  roundWinner: TeamId | null;
  isCourtWin: boolean;
  isGoonCourtWin: boolean;
  trickCounts: RoundScore;
  roundScores: RoundScore;
  onContinue: () => void;
  roundNumber: number;
}

export default function RoundResult({
  visible,
  roundWinner,
  isCourtWin,
  isGoonCourtWin,
  trickCounts,
  roundScores,
  onContinue,
  roundNumber,
}: RoundResultProps) {
  const colors = useColors();
  const scaleAnim = useRef(new Animated.Value(0.7)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Haptics.notificationAsync(
        roundWinner === "A"
          ? Haptics.NotificationFeedbackType.Success
          : Haptics.NotificationFeedbackType.Warning
      );
      Animated.parallel([
        Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, tension: 70, friction: 7 }),
        Animated.timing(fadeAnim, { toValue: 1, duration: 250, useNativeDriver: true }),
      ]).start();
    } else {
      scaleAnim.setValue(0.7);
      fadeAnim.setValue(0);
    }
  }, [visible]);

  const isHumanWin = roundWinner === "A";
  const winColor = isHumanWin ? colors.teamA : colors.teamB;
  const winLabel = isHumanWin ? "Team A Wins!" : "Team B Wins!";

  let courtLabel = "";
  if (isGoonCourtWin) courtLabel = "GOON COURT!";
  else if (isCourtWin) courtLabel = "COURT!";

  return (
    <Modal transparent visible={visible} animationType="none">
      <View style={[styles.overlay, { backgroundColor: colors.overlay }]}>
        <Animated.View
          style={[
            styles.dialog,
            { backgroundColor: colors.feltLight, borderColor: winColor },
            { transform: [{ scale: scaleAnim }], opacity: fadeAnim },
          ]}
        >
          {courtLabel ? (
            <View style={[styles.courtBadge, { backgroundColor: colors.gold }]}>
              <Text style={[styles.courtLabel, { color: colors.primaryForeground, fontFamily: "Inter_700Bold" }]}>
                {courtLabel}
              </Text>
            </View>
          ) : null}

          <MaterialCommunityIcons
            name={isHumanWin ? "trophy" : "cards-spade"}
            size={48}
            color={winColor}
          />
          <Text style={[styles.winLabel, { color: winColor, fontFamily: "Inter_700Bold" }]}>
            {winLabel}
          </Text>

          <View style={styles.trickRow}>
            <View style={styles.trickCol}>
              <View style={[styles.teamDot, { backgroundColor: colors.teamA }]} />
              <Text style={[styles.trickNum, { color: colors.cream, fontFamily: "Inter_700Bold" }]}>
                {trickCounts.teamA}
              </Text>
              <Text style={[styles.trickSub, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
                tricks
              </Text>
            </View>
            <Text style={[styles.vs, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>vs</Text>
            <View style={styles.trickCol}>
              <View style={[styles.teamDot, { backgroundColor: colors.teamB }]} />
              <Text style={[styles.trickNum, { color: colors.cream, fontFamily: "Inter_700Bold" }]}>
                {trickCounts.teamB}
              </Text>
              <Text style={[styles.trickSub, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
                tricks
              </Text>
            </View>
          </View>

          <View style={[styles.scoreRow, { borderColor: colors.border }]}>
            <Text style={[styles.scoreLabel, { color: colors.gold, fontFamily: "Inter_500Medium" }]}>
              Overall Score
            </Text>
            <View style={styles.scoreNums}>
              <Text style={[styles.scoreNum, { color: colors.teamA, fontFamily: "Inter_700Bold" }]}>
                {roundScores.teamA}
              </Text>
              <Text style={[styles.scoreDash, { color: colors.mutedForeground }]}>—</Text>
              <Text style={[styles.scoreNum, { color: colors.teamB, fontFamily: "Inter_700Bold" }]}>
                {roundScores.teamB}
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={[styles.continueBtn, { backgroundColor: colors.gold }]}
            onPress={onContinue}
            activeOpacity={0.8}
          >
            <Text style={[styles.continueText, { color: colors.primaryForeground, fontFamily: "Inter_700Bold" }]}>
              Next Round
            </Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  dialog: {
    width: 290,
    borderRadius: 16,
    borderWidth: 2.5,
    padding: 28,
    alignItems: "center",
    gap: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.6,
    shadowRadius: 16,
    elevation: 20,
  },
  courtBadge: {
    position: "absolute",
    top: -16,
    paddingHorizontal: 20,
    paddingVertical: 5,
    borderRadius: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 4,
    elevation: 8,
  },
  courtLabel: {
    fontSize: 14,
    fontWeight: "700",
    letterSpacing: 2,
  },
  winLabel: {
    fontSize: 26,
    fontWeight: "700",
    textAlign: "center",
  },
  trickRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 20,
    marginTop: 4,
  },
  trickCol: {
    alignItems: "center",
    gap: 3,
  },
  teamDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  trickNum: {
    fontSize: 32,
    fontWeight: "700",
  },
  trickSub: {
    fontSize: 10,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  vs: {
    fontSize: 13,
  },
  scoreRow: {
    width: "100%",
    borderTopWidth: 1,
    paddingTop: 12,
    alignItems: "center",
    gap: 6,
  },
  scoreLabel: {
    fontSize: 11,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  scoreNums: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  scoreNum: {
    fontSize: 28,
    fontWeight: "700",
  },
  scoreDash: {
    fontSize: 18,
  },
  continueBtn: {
    marginTop: 4,
    paddingVertical: 13,
    paddingHorizontal: 36,
    borderRadius: 12,
  },
  continueText: {
    fontSize: 16,
    fontWeight: "700",
  },
});
