// components/RestaurantListItem.tsx
// Restaurant card (the Home screen design): image, name, description, and
// rating / delivery fee / delivery time. Closed restaurants are dimmed with a "Closed" tag.
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { formatEta, formatRating, type Restaurant } from "../constants/restaurants";
import { formatPrice } from "../lib/money";
import RestaurantImage from "./RestaurantImage";

const ACCENT = "#FF8F2C";

type Props = {
  restaurant: Restaurant;
  onPress: () => void;
};

export default function RestaurantListItem({ restaurant: r, onPress }: Props) {
  const fee = r.deliveryFee === 0 ? "Free" : formatPrice(r.deliveryFee);
  return (
    <Pressable
      onPress={onPress}
      style={styles.restBody}
      accessibilityRole="button"
      accessibilityLabel={`Open ${r.name}${r.isOpen ? "" : ", closed"}`}
    >
      <View style={!r.isOpen && styles.closedDim}>
        <RestaurantImage uri={r.image} name={r.name} style={styles.restImage} />
      </View>
      {!r.isOpen && (
        <View style={styles.closedTag}>
          <Text style={styles.closedText}>Closed</Text>
        </View>
      )}
      <Text style={styles.restName}>{r.name}</Text>
      <Text style={styles.restSub} numberOfLines={1}>
        {r.description}
      </Text>

      <View style={styles.metaRow}>
        <View style={styles.metaItem} accessibilityLabel={r.rating == null ? "New, no reviews yet" : `Rated ${formatRating(r)} out of 5`}>
          <Ionicons name="star-outline" size={18} color={ACCENT} />
          <Text style={styles.metaText}>{formatRating(r)}</Text>
        </View>
        <View style={styles.metaItem} accessibilityLabel={`Delivery fee ${fee}`}>
          <MaterialCommunityIcons name="truck-fast-outline" size={18} color={ACCENT} />
          <Text style={styles.metaText}>{fee}</Text>
        </View>
        <View style={styles.metaItem} accessibilityLabel={`Delivery time ${formatEta(r)}`}>
          <Ionicons name="time-outline" size={18} color={ACCENT} />
          <Text style={styles.metaText}>{formatEta(r)}</Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  restBody: { paddingLeft: 10 }, // ← moves title, subtitle, and meta a bit right
  restImage: { width: "100%", height: 190, borderRadius: 16, overflow: "hidden" },
  restName: { marginTop: 12, fontSize: 22, fontWeight: "700", color: "#1D1D1F" },
  restSub: { marginTop: 4, color: "#959AA5", fontSize: 15 },
  metaRow: { marginTop: 10, flexDirection: "row", alignItems: "center", gap: 18 },
  metaItem: { flexDirection: "row", alignItems: "center", gap: 6 },
  metaText: { fontSize: 15, color: "#1D1D1F", fontWeight: "600" },
  closedDim: { opacity: 0.45 },
  closedTag: {
    position: "absolute",
    top: 12,
    left: 22,
    backgroundColor: "#1D1D1F",
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  closedText: { color: "#fff", fontSize: 13, fontWeight: "700" },
});
