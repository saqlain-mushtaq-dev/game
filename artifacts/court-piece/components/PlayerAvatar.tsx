import React from "react";
import { StyleSheet, Text, View, Animated } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Player, PlayerId } from "@/engine/gameEngine";
import { useColors } from "@/hooks/useColors";

interface PlayerAvatarProps {
  player: Player;
  isCurrentPlayer: boolean;
  trickCount: number;
  cardCount: number;
  position: "top" | "left" | "right";
  isDealer: boolean;
  isTrumpCaller: boolean;
}

export default function PlayerAvatar({
  player,
  isCurrentPlayer,
  trickCount,
  cardCount,
  position,
  isDealer,
  isTrumpCaller,
}: PlayerAvatarProps) {
  const colors = useColors();
  const isHorizontal = position === "top";

  const teamColor = player.teamId === "A" ? colors.teamA : colors.teamB;
  const iconName = player.id === 2
    ? "account"
    : player.id === 1
    ? "account"
    : player.id === 3
    ? "account"
    : "account";

  return (
    <View style={[styles.container, isHorizontal ? styles.horizontal : styles.vertical]}>
      <View
        style={[
          styles.avatar,
          { backgroundColor: teamColor, borderColor: isCurrentPlayer ? colors.gold : "transparent" },
          isCurrentPlayer && styles.activeAvatar,
        ]}
      >
        <MaterialCommunityIcons
          name="account"
          size={22}
          color="#fff"
        />
      </View>
      <View style={styles.info}>
        <Text
          style={[
            styles.name,
            { color: colors.cream, fontFamily: "Inter_600SemiBold" },
            isCurrentPlayer && { color: colors.goldLight },
          ]}
          numberOfLines={1}
        >
          {player.name}
          {isDealer ? " D" : ""}
        </Text>
        <View style={styles.badges}>
          <View style={[styles.badge, { backgroundColor: colors.muted }]}>
            <Text style={[styles.badgeText, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>
              {trickCount}T
            </Text>
          </View>
          <View style={[styles.badge, { backgroundColor: colors.muted }]}>
            <Text style={[styles.badgeText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
              {cardCount}c
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
  },
  horizontal: {
    flexDirection: "column",
    gap: 4,
  },
  vertical: {
    flexDirection: "row",
    gap: 6,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2.5,
  },
  activeAvatar: {
    shadowColor: "#c9a227",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 6,
    elevation: 8,
  },
  info: {
    alignItems: "center",
    gap: 2,
  },
  name: {
    fontSize: 11,
    fontWeight: "600",
    textAlign: "center",
  },
  badges: {
    flexDirection: "row",
    gap: 3,
  },
  badge: {
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4,
  },
  badgeText: {
    fontSize: 9,
  },
});
