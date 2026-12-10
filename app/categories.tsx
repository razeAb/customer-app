// app/categories.tsx
// "See All" categories: a grid of every category with how many restaurants serve it.
// Tapping one opens All Restaurants filtered to that category.
import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { CategoryIcon } from "../components/CategoryPills";
import { CATEGORIES, restaurants } from "../constants/restaurants";

const COLORS = {
  bg: "#F3F3F5",
  card: "#FFFFFF",
  text: "#1D1D1F",
  sub: "#6E6E73",
  searchBg: "#F2F2F3",
};

export default function CategoriesScreen() {
  const router = useRouter();
  const goBack = () => (router.canGoBack() ? router.back() : router.replace("/"));

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.bg }} edges={["top"]}>
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <View style={styles.surface}>
          <View style={styles.topRow}>
            <Pressable style={styles.circleBtn} onPress={goBack} accessibilityRole="button" accessibilityLabel="Back">
              <Feather name="chevron-left" size={24} color="#0F172A" />
            </Pressable>
            <Text style={styles.title}>All Categories</Text>
          </View>

          <View style={styles.grid}>
            {CATEGORIES.map((c) => {
              const total = restaurants.filter((r) => r.categories.includes(c.id)).length;
              const open = restaurants.filter((r) => r.isOpen && r.categories.includes(c.id)).length;
              return (
                <Pressable
                  key={c.id}
                  style={[styles.tile, styles.shadowSm]}
                  onPress={() => router.push({ pathname: "/restaurants", params: { category: c.id } })}
                  accessibilityRole="button"
                  accessibilityLabel={`${c.label}, ${total} ${total === 1 ? "restaurant" : "restaurants"}, ${open} open`}
                >
                  <View style={styles.iconWrap}>
                    <CategoryIcon icon={c.icon} color="#8FA2B2" size={26} />
                  </View>
                  <Text style={styles.tileLabel}>{c.label}</Text>
                  <Text style={styles.tileCount}>
                    {total === 0 ? "Coming soon" : `${total} ${total === 1 ? "place" : "places"} · ${open} open`}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  surface: {
    backgroundColor: COLORS.card,
    borderRadius: 24,
    padding: 16,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },
  topRow: { flexDirection: "row", alignItems: "center", columnGap: 12 },
  circleBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.searchBg,
    alignItems: "center",
    justifyContent: "center",
  },
  title: { fontSize: 22, fontWeight: "700", color: COLORS.text },
  grid: { marginTop: 16, flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: 14 },
  tile: {
    width: "48%",
    backgroundColor: COLORS.card,
    borderRadius: 20,
    paddingVertical: 18,
    paddingHorizontal: 12,
    alignItems: "center",
  },
  iconWrap: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: "#E5ECF2",
    alignItems: "center",
    justifyContent: "center",
  },
  tileLabel: { marginTop: 10, fontSize: 16, fontWeight: "700", color: COLORS.text },
  tileCount: { marginTop: 4, fontSize: 13, color: COLORS.sub },
  shadowSm: {
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },
});
