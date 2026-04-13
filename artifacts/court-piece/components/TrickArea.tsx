import React, { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
} from "react-native-reanimated";
import { TrickCard, Suit } from "@/engine/gameEngine";
import CardComponent from "./CardComponent";
import { useColors } from "@/hooks/useColors";

interface TrickAreaProps {
  trickCards: TrickCard[];
  trumpSuit: Suit | null;
  phase: string;
}

function TrickCardItem({ tc, index }: { tc: TrickCard; index: number }) {
  const opacity = useSharedValue(0);
  const slideY = useSharedValue(16);

  useEffect(() => {
    opacity.value = withTiming(1, { duration: 220 });
    slideY.value = withSpring(0, { damping: 14, stiffness: 160 });
  }, []);

  const offsets: { [key: number]: { x: number; y: number } } = {
    0: { x: 0, y: 22 },
    1: { x: -28, y: 0 },
    2: { x: 0, y: -22 },
    3: { x: 28, y: 0 },
  };
  const { x, y } = offsets[tc.playerId] ?? { x: 0, y: 0 };
  const rotations = [0, -5, 3, 7];
  const rotate = rotations[index % 4];

  const animStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [
      { translateX: x },
      { translateY: y + slideY.value },
      { rotate: `${rotate}deg` },
    ],
  }));

  return (
    <Animated.View style={[styles.trickCard, animStyle]}>
      <CardComponent card={tc.card} small />
    </Animated.View>
  );
}

export default function TrickArea({ trickCards, trumpSuit, phase }: TrickAreaProps) {
  const colors = useColors();

  const getSuitSymbol = (suit: Suit): string => {
    const map: Record<Suit, string> = {
      spades: "♠",
      hearts: "♥",
      diamonds: "♦",
      clubs: "♣",
    };
    return map[suit];
  };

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
            {getSuitSymbol(trumpSuit)}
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
