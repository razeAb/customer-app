// components/CategoryPills.tsx
// Horizontal category pills (the Home screen design), shared with the All Restaurants screen.
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { CATEGORIES, type Category } from "../constants/restaurants";
import type { CategoryFilter } from "../lib/filterRestaurants";

const ALL_PILL = { id: "all" as const, label: "All" };

export function CategoryIcon({ icon, color, size = 18 }: { icon: Category["icon"] | null; color: string; size?: number }) {
  if (!icon) return <Ionicons name="ellipse" size={size} color={color} />;
  return icon.set === "mci" ? (
    <MaterialCommunityIcons name={icon.name} size={size} color={color} />
  ) : (
    <Ionicons name={icon.name} size={size} color={color} />
  );
}

type Props = {
  value: CategoryFilter;
  onChange: (value: CategoryFilter) => void;
};

export default function CategoryPills({ value, onChange }: Props) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ paddingVertical: 8 }}
      keyboardShouldPersistTaps="handled"
    >
      {[ALL_PILL, ...CATEGORIES].map((cat) => {
        const active = value === cat.id;
        return (
          <Pressable
            key={cat.id}
            onPress={() => onChange(active && cat.id !== "all" ? "all" : cat.id)}
            style={[styles.pill, { backgroundColor: active ? "#FFD37E" : "#FFFFFF" }, styles.shadowSm]}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            accessibilityLabel={`${cat.label} category`}
          >
            <View style={styles.pillIconWrap}>
              <CategoryIcon icon={"icon" in cat ? cat.icon : null} color="#8FA2B2" />
            </View>
            <Text style={[styles.pillLabel, { fontWeight: active ? "700" : "600" }]}>{cat.label}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 28,
    marginRight: 12,
  },
  pillIconWrap: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#E5ECF2",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  pillLabel: { fontSize: 16, color: "#1D1D1F" },
  shadowSm: {
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },
});
