import React from "react";
import { StyleSheet, View, ScrollView, Text, Platform } from "react-native";
import { Card, getValidCards } from "@/engine/gameEngine";
import CardComponent from "./CardComponent";
import { useColors } from "@/hooks/useColors";

interface PlayerHandProps {
  hand: Card[];
  ledSuit: string | null;
  isCurrentPlayer: boolean;
  onCardPress: (card: Card) => void;
  phase: string;
  trumpSuit: string | null;
}

export default function PlayerHand({
  hand,
  ledSuit,
  isCurrentPlayer,
  onCardPress,
  phase,
  trumpSuit,
}: PlayerHandProps) {
  const colors = useColors();
  const canPlay = isCurrentPlayer && phase === "playing";
  const validCardIds = canPlay
    ? new Set(getValidCards(hand, ledSuit as any).map((c) => c.id))
    : new Set<string>();

  const sortedHand = [...hand].sort((a, b) => {
    const suitOrder: Record<string, number> = { spades: 0, hearts: 1, diamonds: 2, clubs: 3 };
    if (a.suit !== b.suit) return suitOrder[a.suit] - suitOrder[b.suit];
    return b.rank - a.rank;
  });

  const overlap = hand.length > 8 ? 28 : hand.length > 5 ? 24 : 18;

  return (
    <View style={[styles.container, { backgroundColor: "transparent" }]}>
      {canPlay && (
        <Text style={[styles.hint, { color: colors.goldLight, fontFamily: "Inter_400Regular" }]}>
          Your turn — tap a card to play
        </Text>
      )}
      <View style={styles.handRow}>
        {sortedHand.map((card, i) => {
          const isValid = validCardIds.has(card.id);
          const isDisabled = canPlay && !isValid;
          return (
            <View
              key={card.id}
              style={[
                styles.cardSlot,
                { marginLeft: i === 0 ? 0 : -overlap },
                { zIndex: i },
              ]}
            >
              <CardComponent
                card={card}
                onPress={canPlay && isValid ? onCardPress : undefined}
                disabled={isDisabled}
                style={isDisabled ? { opacity: 0.5 } : undefined}
                elevated={isValid && canPlay}
              />
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    paddingVertical: 4,
  },
  hint: {
    fontSize: 11,
    marginBottom: 4,
    letterSpacing: 0.3,
  },
  handRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    paddingHorizontal: 8,
  },
  cardSlot: {
    alignItems: "center",
  },
});
