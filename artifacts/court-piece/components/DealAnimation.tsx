import React, { useEffect, useRef, useState } from "react";
import { Animated, Dimensions, StyleSheet, Text, View } from "react-native";
import { useColors } from "@/hooks/useColors";

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get("window");

interface DealAnimationProps {
  visible: boolean;
  cardCount: number;
}

function FlyingCard({ delay, targetX, targetY }: { delay: number; targetX: number; targetY: number }) {
  const colors = useColors();
  const posX = useRef(new Animated.Value(0)).current;
  const posY = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const rotate = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    setTimeout(() => {
      Animated.parallel([
        Animated.timing(opacity, { toValue: 1, duration: 80, useNativeDriver: true }),
        Animated.spring(posX, { toValue: targetX, useNativeDriver: true, tension: 60, friction: 8 }),
        Animated.spring(posY, { toValue: targetY, useNativeDriver: true, tension: 60, friction: 8 }),
        Animated.timing(rotate, { toValue: 1, duration: 300, useNativeDriver: true }),
      ]).start(() => {
        Animated.timing(opacity, { toValue: 0, duration: 200, useNativeDriver: true }).start();
      });
    }, delay);
  }, []);

  const rot = rotate.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "360deg"] });

  return (
    <Animated.View
      style={[
        styles.flyCard,
        { backgroundColor: colors.cardBack, borderColor: colors.goldLight },
        {
          transform: [{ translateX: posX }, { translateY: posY }, { rotate: rot }],
          opacity,
        },
      ]}
    />
  );
}

export default function DealAnimation({ visible, cardCount }: DealAnimationProps) {
  const colors = useColors();
  if (!visible) return null;

  const targets = [
    { x: 0, y: SCREEN_H * 0.2 },
    { x: -SCREEN_W * 0.3, y: 0 },
    { x: 0, y: -SCREEN_H * 0.2 },
    { x: SCREEN_W * 0.3, y: 0 },
  ];

  const cards = Array.from({ length: Math.min(cardCount, 20) }, (_, i) => {
    const player = i % 4;
    return {
      delay: i * 60,
      targetX: targets[player].x,
      targetY: targets[player].y,
    };
  });

  return (
    <View style={[styles.container, { backgroundColor: "transparent" }]} pointerEvents="none">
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
    pointerEvents: "none",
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
