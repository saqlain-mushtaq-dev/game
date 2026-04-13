import React, { useEffect, useRef } from "react";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Animated,
  Platform,
} from "react-native";
import { Card, getRankDisplay, getSuitSymbol } from "@/engine/gameEngine";
import { useColors } from "@/hooks/useColors";

interface CardProps {
  card: Card;
  onPress?: (card: Card) => void;
  disabled?: boolean;
  faceDown?: boolean;
  style?: object;
  small?: boolean;
  selected?: boolean;
  elevated?: boolean;
}

function CardFace({ card, small, colors }: { card: Card; small: boolean; colors: ReturnType<typeof useColors> }) {
  const isRed = card.suit === "hearts" || card.suit === "diamonds";
  const suitColor = isRed ? colors.heartRed : colors.clubBlack;
  const symbol = getSuitSymbol(card.suit);
  const rankText = getRankDisplay(card.rank);

  if (small) {
    return (
      <View style={styles.cardFaceSmall}>
        <Text style={[styles.rankSmall, { color: suitColor, fontFamily: "Inter_700Bold" }]}>
          {rankText}
        </Text>
        <Text style={[styles.suitSmall, { color: suitColor }]}>{symbol}</Text>
      </View>
    );
  }

  return (
    <View style={styles.cardFace}>
      <View style={styles.cardTopLeft}>
        <Text style={[styles.rank, { color: suitColor, fontFamily: "Inter_700Bold" }]}>{rankText}</Text>
        <Text style={[styles.suit, { color: suitColor }]}>{symbol}</Text>
      </View>
      <Text style={[styles.centerSuit, { color: suitColor }]}>{symbol}</Text>
      <View style={styles.cardBottomRight}>
        <Text style={[styles.rank, { color: suitColor, fontFamily: "Inter_700Bold", transform: [{ rotate: "180deg" }] }]}>{rankText}</Text>
        <Text style={[styles.suit, { color: suitColor, transform: [{ rotate: "180deg" }] }]}>{symbol}</Text>
      </View>
    </View>
  );
}

function CardBack({ small, colors }: { small: boolean; colors: ReturnType<typeof useColors> }) {
  return (
    <View
      style={[
        styles.cardBack,
        { backgroundColor: colors.cardBack },
        small && styles.cardBackSmall,
      ]}
    >
      <View style={[styles.cardBackInner, { borderColor: colors.goldLight }]}>
        <Text style={[styles.cardBackSymbol, { color: colors.goldLight }]}>♠</Text>
      </View>
    </View>
  );
}

export default function CardComponent({
  card,
  onPress,
  disabled = false,
  faceDown = false,
  style,
  small = false,
  selected = false,
  elevated = false,
}: CardProps) {
  const colors = useColors();
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePress = () => {
    if (disabled || !onPress) return;
    Animated.sequence([
      Animated.timing(scaleAnim, { toValue: 0.95, duration: 80, useNativeDriver: true }),
      Animated.timing(scaleAnim, { toValue: 1, duration: 80, useNativeDriver: true }),
    ]).start(() => onPress(card));
  };

  const cardStyle = [
    styles.card,
    small ? styles.cardSmall : null,
    { backgroundColor: colors.cream, borderColor: colors.border },
    selected && { borderColor: colors.gold, borderWidth: 2.5, transform: [{ translateY: -10 }] },
    elevated && styles.elevated,
    style,
  ];

  if (!onPress) {
    return (
      <View style={cardStyle}>
        {faceDown ? (
          <CardBack small={small} colors={colors} />
        ) : (
          <CardFace card={card} small={small} colors={colors} />
        )}
      </View>
    );
  }

  return (
    <TouchableOpacity
      onPress={handlePress}
      disabled={disabled}
      activeOpacity={0.85}
    >
      <Animated.View style={[cardStyle, { transform: [{ scale: scaleAnim }] }]}>
        {faceDown ? (
          <CardBack small={small} colors={colors} />
        ) : (
          <CardFace card={card} small={small} colors={colors} />
        )}
      </Animated.View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 56,
    height: 80,
    borderRadius: 6,
    borderWidth: 1,
    backgroundColor: "#f5e6c8",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 4,
    overflow: "hidden",
    justifyContent: "center",
    alignItems: "center",
  },
  cardSmall: {
    width: 36,
    height: 52,
    borderRadius: 4,
  },
  elevated: {
    shadowOpacity: 0.5,
    shadowRadius: 5,
    elevation: 8,
  },
  cardFace: {
    flex: 1,
    width: "100%",
    padding: 3,
    justifyContent: "space-between",
  },
  cardFaceSmall: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 1,
  },
  cardTopLeft: {
    alignItems: "flex-start",
  },
  cardBottomRight: {
    alignItems: "flex-end",
  },
  rank: {
    fontSize: 13,
    fontWeight: "700",
    lineHeight: 15,
  },
  rankSmall: {
    fontSize: 11,
    fontWeight: "700",
    lineHeight: 13,
  },
  suit: {
    fontSize: 11,
    lineHeight: 12,
  },
  suitSmall: {
    fontSize: 9,
    lineHeight: 10,
  },
  centerSuit: {
    fontSize: 22,
    textAlign: "center",
    lineHeight: 26,
  },
  cardBack: {
    flex: 1,
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
    padding: 4,
  },
  cardBackSmall: {
    padding: 2,
  },
  cardBackInner: {
    flex: 1,
    width: "100%",
    borderRadius: 3,
    borderWidth: 1.5,
    justifyContent: "center",
    alignItems: "center",
  },
  cardBackSymbol: {
    fontSize: 16,
  },
});
