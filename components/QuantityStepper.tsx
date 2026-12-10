// components/QuantityStepper.tsx
import { Feather } from "@expo/vector-icons";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

type Props = {
  quantity: number;
  onDecrement: () => void;
  onIncrement: () => void;
  itemName: string; // for screen-reader labels
};

export default function QuantityStepper({ quantity, onDecrement, onIncrement, itemName }: Props) {
  return (
    <View style={styles.wrap}>
      <Pressable
        onPress={onDecrement}
        hitSlop={6}
        style={styles.btn}
        accessibilityRole="button"
        accessibilityLabel={quantity === 1 ? `Remove ${itemName}` : `Decrease ${itemName}`}
      >
        <Feather name={quantity === 1 ? "trash-2" : "minus"} size={16} color="#FF8F2C" />
      </Pressable>
      <Text style={styles.qty} accessibilityLabel={`${quantity} ${itemName}`}>
        {quantity}
      </Text>
      <Pressable
        onPress={onIncrement}
        hitSlop={6}
        style={styles.btn}
        accessibilityRole="button"
        accessibilityLabel={`Increase ${itemName}`}
      >
        <Feather name="plus" size={16} color="#FF8F2C" />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF1E3",
    borderRadius: 18,
    height: 36,
    paddingHorizontal: 4,
  },
  btn: { width: 30, height: 30, borderRadius: 15, alignItems: "center", justifyContent: "center" },
  qty: { minWidth: 22, textAlign: "center", fontSize: 15, fontWeight: "800", color: "#1D1D1F" },
});
