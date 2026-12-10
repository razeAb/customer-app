// app/restaurants.tsx
// "See All" restaurants: every restaurant (closed ones dimmed, listed last), with search,
// category pills and sorting. Same look as the Home screen.
import { Feather } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
import { FlatList, Keyboard, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import CategoryPills from "../components/CategoryPills";
import RestaurantListItem from "../components/RestaurantListItem";
import { CATEGORIES, type Restaurant, restaurants } from "../constants/restaurants";
import {
  type CategoryFilter,
  filterRestaurants,
  SORT_LABELS,
  type SortOption,
  sortRestaurants,
} from "../lib/filterRestaurants";

const SPACING = 16;
const COLORS = {
  bg: "#F3F3F5",
  card: "#FFFFFF",
  text: "#1D1D1F",
  sub: "#6E6E73",
  accent: "#FF8F2C",
  searchBg: "#F2F2F3",
  chipOn: "#0E1B3D",
};

const SORTS = Object.keys(SORT_LABELS) as SortOption[];

function parseCategory(raw: string | undefined): CategoryFilter {
  return CATEGORIES.some((c) => c.id === raw) ? (raw as CategoryFilter) : "all";
}

export default function AllRestaurantsScreen() {
  const params = useLocalSearchParams<{ category?: string }>();
  const router = useRouter();

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryFilter>(() => parseCategory(params.category));
  const [sort, setSort] = useState<SortOption>("recommended");

  const results = useMemo(
    () => sortRestaurants(filterRestaurants(restaurants, query, category), sort),
    [query, category, sort],
  );
  const openCount = results.filter((r) => r.isOpen).length;
  const isFiltering = query.trim().length > 0 || category !== "all";

  const goBack = () => (router.canGoBack() ? router.back() : router.replace("/"));
  const open = (r: Restaurant) => {
    Keyboard.dismiss();
    router.push({ pathname: "/restaurant/[id]", params: { id: r.id } });
  };
  const clearFilters = () => {
    setQuery("");
    setCategory("all");
  };

  const header = (
    <View>
      <View style={styles.topRow}>
        <Pressable style={styles.circleBtn} onPress={goBack} accessibilityRole="button" accessibilityLabel="Back">
          <Feather name="chevron-left" size={24} color="#0F172A" />
        </Pressable>
        <Text style={styles.title}>All Restaurants</Text>
      </View>

      <View style={styles.searchBar}>
        <Feather name="search" size={20} color={COLORS.sub} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search dishes, restaurants"
          placeholderTextColor={COLORS.sub}
          returnKeyType="search"
          value={query}
          onChangeText={setQuery}
          autoCorrect={false}
          autoCapitalize="none"
          accessibilityLabel="Search restaurants"
        />
        {query.length > 0 && (
          <Pressable onPress={() => setQuery("")} hitSlop={10} accessibilityRole="button" accessibilityLabel="Clear search">
            <Feather name="x-circle" size={18} color={COLORS.sub} />
          </Pressable>
        )}
      </View>

      <View style={{ marginTop: 14 }}>
        <CategoryPills value={category} onChange={setCategory} />
      </View>

      {/* Sort */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.sortRow}>
        <Text style={styles.sortLabel}>Sort:</Text>
        {SORTS.map((s) => {
          const on = sort === s;
          return (
            <Pressable
              key={s}
              onPress={() => setSort(s)}
              style={[styles.sortChip, on && styles.sortChipOn]}
              accessibilityRole="button"
              accessibilityState={{ selected: on }}
              accessibilityLabel={`Sort by ${SORT_LABELS[s]}`}
            >
              <Text style={[styles.sortText, on && styles.sortTextOn]}>{SORT_LABELS[s]}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={styles.countRow}>
        <Text style={styles.countText}>
          {results.length} {results.length === 1 ? "restaurant" : "restaurants"} · {openCount} open now
        </Text>
        {isFiltering && (
          <Pressable style={styles.clearRow} onPress={clearFilters} accessibilityRole="button">
            <Text style={styles.clearText}>Clear</Text>
            <Feather name="x" size={16} color={COLORS.sub} />
          </Pressable>
        )}
      </View>
    </View>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.bg }} edges={["top"]}>
      <FlatList
        data={results}
        keyExtractor={(r) => r.id}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: SPACING }}
        ListHeaderComponent={header}
        ListHeaderComponentStyle={styles.surfaceTop}
        renderItem={({ item, index }) => (
          <View style={[styles.surfaceMid, index === results.length - 1 && styles.surfaceBottom]}>
            <RestaurantListItem restaurant={item} onPress={() => open(item)} />
          </View>
        )}
        ListEmptyComponent={
          <View style={[styles.surfaceMid, styles.surfaceBottom, styles.empty]}>
            <Feather name="search" size={28} color={COLORS.sub} />
            <Text style={styles.emptyTitle}>No restaurants match</Text>
            <Pressable onPress={clearFilters} accessibilityRole="button">
              <Text style={styles.emptyLink}>Clear search and filters</Text>
            </Pressable>
          </View>
        }
      />
    </SafeAreaView>
  );
}

// The list is drawn as one white "surface" card like Home: header = top of the card,
// each row = middle, last row = rounded bottom.
const styles = StyleSheet.create({
  surfaceTop: {
    backgroundColor: COLORS.card,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: SPACING,
    paddingBottom: 4,
  },
  surfaceMid: { backgroundColor: COLORS.card, paddingHorizontal: SPACING, paddingBottom: SPACING },
  surfaceBottom: { borderBottomLeftRadius: 24, borderBottomRightRadius: 24 },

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

  searchBar: {
    marginTop: 14,
    backgroundColor: COLORS.searchBg,
    borderRadius: 18,
    height: 52,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  searchInput: { flex: 1, minWidth: 0, fontSize: 16, color: COLORS.text },

  sortRow: { alignItems: "center", gap: 8, paddingVertical: 8 },
  sortLabel: { fontSize: 14, color: COLORS.sub, marginRight: 2 },
  sortChip: { height: 32, paddingHorizontal: 12, borderRadius: 16, backgroundColor: COLORS.searchBg, justifyContent: "center" },
  sortChipOn: { backgroundColor: COLORS.chipOn },
  sortText: { fontSize: 14, fontWeight: "600", color: COLORS.text },
  sortTextOn: { color: "#fff" },

  countRow: { marginTop: 6, marginBottom: 10, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  countText: { fontSize: 14, color: COLORS.sub },
  clearRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  clearText: { color: COLORS.sub, fontSize: 15 },

  empty: { alignItems: "center", paddingVertical: 32, gap: 8 },
  emptyTitle: { fontSize: 16, fontWeight: "600", color: COLORS.text, textAlign: "center" },
  emptyLink: { fontSize: 15, fontWeight: "700", color: COLORS.accent },
});
