import React, { useEffect } from "react";
import { Dimensions, StyleSheet, Text, View } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  withDelay,
  runOnJS,
} from "react-native-reanimated";
import { useColors } from "@/hooks/useColors";

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get("window");

interface DealAnimationProps {
  visible: boolean;
  cardCount: number;
}

function FlyingCard({ delay, targetX, targetY }: { delay: number; targetX: number; targetY: number }) {
  const colors = useColors();
  const opacity = useSharedValue(0);
  const posX = useSharedValue(0);
  const posY = useSharedValue(0);
  const rotate = useSharedValue(0);

  useEffect(() => {
    opacity.value = withDelay(delay, withTiming(1, { duration: 80 }));
    posX.value = withDelay(delay, withSpring(targetX, { damping: 14, stiffness: 120 }));
    posY.value = withDelay(delay, withSpring(targetY, { damping: 14, stiffness: 120 }));
    rotate.value = withDelay(delay, withTiming(360, { duration: 350 }));
  }, []);

  const animStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [
      { translateX: posX.value },
      { translateY: posY.value },
      { rotate: `${rotate.value}deg` },
    ],
  }));

  return (
    <Animated.View
      style={[
        styles.flyCard,
        { backgroundColor: colors.cardBack, borderColor: colors.goldLight },
        animStyle,
      ]}
    />
  );
}

export default function DealAnimation({ visible, cardCount }: DealAnimationProps) {
  const colors = useColors();
  if (!visible) return null;

  const targets = [
    { x: 0, y: SCREEN_H * 0.22 },
    { x: -SCREEN_W * 0.3, y: 0 },
    { x: 0, y: -SCREEN_H * 0.22 },
    { x: SCREEN_W * 0.3, y: 0 },
  ];

  const cards = Array.from({ length: Math.min(cardCount, 20) }, (_, i) => {
    const player = i % 4;
    return { delay: i * 55, targetX: targets[player].x, targetY: targets[player].y };
  });

  return (
    <View style={styles.container} pointerEvents="none">
      <View style={styles.center}>
        {cards.map((c, i) => (
          <FlyingCard key={i} delay={c.delay} targetX={c.targetX} targetY={c.targetY} />
        ))}
      </View>
      <Text style={[styles.dealingText, { color: colors.goldLight, fontFamily: "Inter_600SemiBold" }]}>
        Dealing cards...
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 10,
  },
  center: {
    position: "absolute",
    top: "50%",
    left: "50%",
  },
  flyCard: {
    position: "absolute",
    width: 32,
    height: 46,
    borderRadius: 4,
    borderWidth: 1,
  },
  dealingText: {
    position: "absolute",
    bottom: "30%",
    fontSize: 16,
    letterSpacing: 1,
  },
});
