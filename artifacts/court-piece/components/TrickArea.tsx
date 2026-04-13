import React, { useEffect, useRef } from "react";
import { Animated, StyleSheet, Text, View } from "react-native";
import { TrickCard, PlayerId } from "@/engine/gameEngine";
import CardComponent from "./CardComponent";
import { useColors } from "@/hooks/useColors";

interface TrickAreaProps {
  trickCards: TrickCard[];
  trumpSuit: string | null;
  phase: string;
}

const POSITION_MAP: Record<PlayerId, { top?: number; bottom?: number; left?: number; right?: number }> = {
  0: { bottom: 4, left: "50%" as any },
  1: { top: "50%" as any, left: 4 },
  2: { top: 4, left: "50%" as any },
  3: { top: "50%" as any, right: 4 },
};

function TrickCardItem({ tc, index }: { tc: TrickCard; index: number }) {
  const colors = useColors();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 250, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 250, useNativeDriver: true }),
    ]).start();
  }, []);

  const offsets: Record<number, { x: number; y: number }> = {
    0: { x: 0, y: 24 },
    1: { x: -30, y: 0 },
    2: { x: 0, y: -24 },
    3: { x: 30, y: 0 },
  };
  const { x, y } = offsets[tc.playerId] ?? { x: 0, y: 0 };
  const rotations = [0, -5, 3, 7];
  const rotate = rotations[index % 4];

  return (
    <Animated.View
      style={[
        styles.trickCard,
        {
          transform: [
            { translateX: x },
            { translateY: y },
            { rotate: `${rotate}deg` },
            { translateY: slideAnim },
          ],
          opacity: fadeAnim,
        },
      ]}
    >
      <CardComponent card={tc.card} small />
    </Animated.View>
  );
}

export default function TrickArea({ trickCards, trumpSuit, phase }: TrickAreaProps) {
  const colors = useColors();

  return (
    <View style={[styles.container, { backgroundColor: colors.feltDark, borderColor: colors.border }]}>
      <View style={styles.inner}>
        {trickCards.map((tc, i) => (
          <TrickCardItem key={`${tc.card.id}-${i}`} tc={tc} index={i} />
        ))}
        {trickCards.length === 0 && (
          <View style={styles.emptyCenter}>
            <View style={[styles.centerDot, { backgroundColor: colors.muted }]} />
          </View>
        )}
      </View>
      {trumpSuit && (
        <View style={[styles.trumpBadge, { backgroundColor: colors.gold }]}>
          <Text style={[styles.trumpText, { color: colors.primaryForeground, fontFamily: "Inter_700Bold" }]}>
            {trumpSuit === "spades" ? "♠" : trumpSuit === "hearts" ? "♥" : trumpSuit === "diamonds" ? "♦" : "♣"}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 130,
    height: 130,
    borderRadius: 8,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  inner: {
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  trickCard: {
    position: "absolute",
  },
  emptyCenter: {
    justifyContent: "center",
    alignItems: "center",
  },
  centerDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  trumpBadge: {
    position: "absolute",
    top: -12,
    right: -12,
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 2,
    elevation: 5,
  },
  trumpText: {
    fontSize: 14,
    fontWeight: "700",
  },
});
