import React, { useRef, useEffect } from "react";
import {
  Animated,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Suit } from "@/engine/gameEngine";
import { useColors } from "@/hooks/useColors";
import * as Haptics from "expo-haptics";

interface TrumpSelectorProps {
  visible: boolean;
  onSelect: (suit: Suit) => void;
  trumpCallerName: string;
  isHumanCaller: boolean;
}

const SUITS: Array<{ suit: Suit; symbol: string; label: string; isRed: boolean }> = [
  { suit: "spades", symbol: "♠", label: "Spades", isRed: false },
  { suit: "hearts", symbol: "♥", label: "Hearts", isRed: true },
  { suit: "clubs", symbol: "♣", label: "Clubs", isRed: false },
  { suit: "diamonds", symbol: "♦", label: "Diamonds", isRed: true },
];

export default function TrumpSelector({
  visible,
  onSelect,
  trumpCallerName,
  isHumanCaller,
}: TrumpSelectorProps) {
  const colors = useColors();
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, tension: 80, friction: 8 }),
        Animated.timing(fadeAnim, { toValue: 1, duration: 200, useNativeDriver: true }),
      ]).start();
    } else {
      scaleAnim.setValue(0.8);
      fadeAnim.setValue(0);
    }
  }, [visible]);

  const handleSelect = (suit: Suit) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onSelect(suit);
  };

  return (
    <Modal transparent visible={visible} animationType="none">
      <View style={[styles.overlay, { backgroundColor: colors.overlay }]}>
        <Animated.View
          style={[
            styles.dialog,
            { backgroundColor: colors.feltLight, borderColor: colors.gold },
            { transform: [{ scale: scaleAnim }], opacity: fadeAnim },
          ]}
        >
          <Text style={[styles.title, { color: colors.gold, fontFamily: "Inter_700Bold" }]}>
            Choose Trump (Rang)
          </Text>
          <Text style={[styles.subtitle, { color: colors.cream, fontFamily: "Inter_400Regular" }]}>
            {isHumanCaller ? "You are the trump caller" : `${trumpCallerName} is choosing...`}
          </Text>

          {isHumanCaller ? (
            <>
              <View style={styles.suitsGrid}>
                {SUITS.map((s) => (
                  <TouchableOpacity
                    key={s.suit}
                    style={[
                      styles.suitButton,
                      { backgroundColor: colors.felt, borderColor: colors.border },
                    ]}
                    onPress={() => handleSelect(s.suit)}
                    activeOpacity={0.7}
                  >
                    <Text
                      style={[
                        styles.suitSymbol,
                        { color: s.isRed ? colors.heartRed : colors.clubBlack },
                      ]}
                    >
                      {s.symbol}
                    </Text>
                    <Text
                      style={[
                        styles.suitLabel,
                        { color: colors.cream, fontFamily: "Inter_500Medium" },
                      ]}
                    >
                      {s.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </>
          ) : (
            <View style={styles.waitingContainer}>
              <Text style={[styles.waitingText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
                AI is selecting trump...
              </Text>
            </View>
          )}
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
    width: 300,
    borderRadius: 14,
    borderWidth: 2,
    padding: 24,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 6,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 13,
    marginBottom: 20,
    textAlign: "center",
    opacity: 0.8,
  },
  suitsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    justifyContent: "center",
  },
  suitButton: {
    width: 110,
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
    gap: 6,
  },
  suitSymbol: {
    fontSize: 36,
  },
  suitLabel: {
    fontSize: 13,
    fontWeight: "500",
  },
  waitingContainer: {
    paddingVertical: 20,
  },
  waitingText: {
    fontSize: 14,
    textAlign: "center",
  },
});
