import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { RoundScore } from "@/engine/gameEngine";
import { useColors } from "@/hooks/useColors";

interface ScoreBoardProps {
  trickCounts: RoundScore;
  roundScores: RoundScore;
  roundNumber: number;
}

export default function ScoreBoard({ trickCounts, roundScores, roundNumber }: ScoreBoardProps) {
  const colors = useColors();

  return (
    <View style={[styles.container, { backgroundColor: colors.feltDark, borderColor: colors.border }]}>
      <Text style={[styles.label, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>
        Round {roundNumber}
      </Text>
      <View style={styles.row}>
        <View style={styles.teamCol}>
          <View style={[styles.teamDot, { backgroundColor: colors.teamA }]} />
          <Text style={[styles.trickNum, { color: colors.cream, fontFamily: "Inter_700Bold" }]}>
            {trickCounts.teamA}
          </Text>
          <Text style={[styles.roundNum, { color: colors.gold, fontFamily: "Inter_600SemiBold" }]}>
            {roundScores.teamA}
          </Text>
        </View>
        <View style={[styles.divider, { backgroundColor: colors.border }]} />
        <View style={styles.teamCol}>
          <View style={[styles.teamDot, { backgroundColor: colors.teamB }]} />
          <Text style={[styles.trickNum, { color: colors.cream, fontFamily: "Inter_700Bold" }]}>
            {trickCounts.teamB}
          </Text>
          <Text style={[styles.roundNum, { color: colors.gold, fontFamily: "Inter_600SemiBold" }]}>
            {roundScores.teamB}
          </Text>
        </View>
      </View>
      <View style={styles.labelRow}>
        <Text style={[styles.subLabel, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>tricks</Text>
        <Text style={[styles.subLabel, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>tricks</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: "center",
    minWidth: 100,
  },
  label: {
    fontSize: 9,
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 4,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  teamCol: {
    alignItems: "center",
    gap: 2,
  },
  teamDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  trickNum: {
    fontSize: 20,
    fontWeight: "700",
  },
  roundNum: {
    fontSize: 11,
    fontWeight: "600",
  },
  divider: {
    width: 1,
    height: 36,
    marginHorizontal: 4,
  },
  labelRow: {
    flexDirection: "row",
    gap: 32,
    marginTop: 2,
  },
  subLabel: {
    fontSize: 8,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
});
