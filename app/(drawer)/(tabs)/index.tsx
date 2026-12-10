// app/(drawer)/(tabs)/index.tsx
import { Feather, Ionicons } from "@expo/vector-icons";
import { DrawerActions } from "@react-navigation/native";
import { useNavigation, useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
import { FlatList, Keyboard, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import CategoryPills from "../../../components/CategoryPills";
import RestaurantListItem from "../../../components/RestaurantListItem";
import { type Restaurant, restaurants } from "../../../constants/restaurants";
import { useCart } from "../../../lib/cart";
import { type CategoryFilter, filterRestaurants } from "../../../lib/filterRestaurants";

const SPACING = 16;
const RADIUS_LG = 24;
const COLORS = {
  bg: "#F3F3F5",
  card: "#FFFFFF",
  text: "#1D1D1F",
  sub: "#6E6E73",
  accent: "#FF8F2C",
  pillOn: "#FFD37E",
  pillOff: "#FFFFFF",
  searchBg: "#F2F2F3",
  divider: "#ECECEE",
  iconDark: "#0F172A",
};

export default function HomeScreen() {
  const router = useRouter();
  const navigation = useNavigation();
  const { itemCount } = useCart();

  const [activeCategory, setActiveCategory] = useState<CategoryFilter>("all");
  const [query, setQuery] = useState("");

  const openRestaurants = useMemo(() => restaurants.filter((r) => r.isOpen), []);


  const results = useMemo(
    () => filterRestaurants(openRestaurants, query, activeCategory),
    [openRestaurants, query, activeCategory],
  );

  const isFiltering = query.trim().length > 0 || activeCategory !== "all";

  const handleOpenRestaurant = (item: Restaurant) => {
    Keyboard.dismiss();
    router.push({ pathname: "/restaurant/[id]", params: { id: item.id } });
  };

  const seeAllRestaurants = () => router.push("/restaurants");

  const clearFilters = () => {
    setQuery("");
    setActiveCategory("all");
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.bg }} edges={["top"]}>
      <ScrollView
        contentContainerStyle={{ padding: SPACING }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.surface}>
          {/* Top row */}
          <View style={styles.topRow}>
            <Pressable
              style={styles.avatarBtn}
              onPress={() => navigation.dispatch(DrawerActions.openDrawer())}
              accessibilityRole="button"
              accessibilityLabel="Open menu"
            >
              <Feather name="menu" size={22} color={COLORS.iconDark} />
            </Pressable>

            <View style={{ flex: 1, paddingHorizontal: 10 }}>
              <Text style={styles.deliverTo}>DELIVER TO</Text>
              <Pressable style={styles.locationRow}>
                <Text style={styles.locationText}>yarka</Text>
                <Feather name="chevron-down" size={18} color={COLORS.sub} />
              </Pressable>
            </View>

            <Pressable
              style={styles.cartBtn}
              onPress={() => router.navigate("/cart")}
              accessibilityRole="button"
              accessibilityLabel={itemCount > 0 ? `Open cart, ${itemCount} items` : "Open cart"}
            >
              <Ionicons name="bag-outline" size={22} color="#fff" />
              {itemCount > 0 && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{itemCount > 99 ? "99+" : itemCount}</Text>
                </View>
              )}
            </Pressable>
          </View>

          {/* Greeting */}
          <Text style={styles.greeting}>
            Hey user, <Text style={{ fontWeight: "700" }}>Good Afternoon!</Text>
          </Text>

          {/* Search */}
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
              clearButtonMode="never"
              accessibilityLabel="Search restaurants"
            />
            {query.length > 0 && (
              <Pressable onPress={() => setQuery("")} hitSlop={10} accessibilityRole="button" accessibilityLabel="Clear search">
                <Feather name="x-circle" size={18} color={COLORS.sub} />
              </Pressable>
            )}
          </View>

          {/* All Categories */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>All Categories</Text>
            <Pressable style={styles.seeAllRow} onPress={() => router.push("/categories")} accessibilityRole="button" accessibilityLabel="See all categories">
              <Text style={styles.seeAll}>See All</Text>
              <Feather name="chevron-right" size={18} color={COLORS.sub} />
            </Pressable>
          </View>

          <CategoryPills value={activeCategory} onChange={setActiveCategory} />

          {/* Open Restaurants */}
          <View style={[styles.sectionHeader, { marginTop: 8 }]}>
            <Text style={styles.sectionTitle}>{isFiltering ? `Results (${results.length})` : "Open Restaurants"}</Text>
            {isFiltering ? (
              <Pressable style={styles.seeAllRow} onPress={clearFilters} accessibilityRole="button">
                <Text style={styles.seeAll}>Clear</Text>
                <Feather name="x" size={16} color={COLORS.sub} />
              </Pressable>
            ) : (
              <Pressable style={styles.seeAllRow} onPress={seeAllRestaurants} accessibilityRole="button" accessibilityLabel="See all restaurants">
                <Text style={styles.seeAll}>See All</Text>
                <Feather name="chevron-right" size={18} color={COLORS.sub} />
              </Pressable>
            )}
          </View>

          <FlatList
            data={results}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ paddingBottom: SPACING }}
            ItemSeparatorComponent={() => <View style={{ height: SPACING }} />}
            ListEmptyComponent={
              <View style={styles.empty}>
                <Feather name="search" size={28} color={COLORS.sub} />
                <Text style={styles.emptyTitle}>
                  {isFiltering ? "No restaurants match" : "No restaurants are open right now"}
                </Text>
                {isFiltering && (
                  <Pressable onPress={clearFilters} accessibilityRole="button">
                    <Text style={styles.emptyLink}>Clear search and filters</Text>
                  </Pressable>
                )}
              </View>
            }
            renderItem={({ item }) => <RestaurantListItem restaurant={item} onPress={() => handleOpenRestaurant(item)} />}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}


const styles = StyleSheet.create({
  surface: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS_LG,
    padding: SPACING,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },
  topRow: { flexDirection: "row", alignItems: "center" },
  avatarBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.searchBg,
    alignItems: "center",
    justifyContent: "center",
  },
  cartBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#0E1B3D",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  badge: {
    position: "absolute",
    top: -2,
    right: -2,
    backgroundColor: COLORS.accent,
    minWidth: 18,
    height: 18,
    paddingHorizontal: 4,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: { color: "#fff", fontSize: 11, fontWeight: "700" },
  deliverTo: { color: COLORS.accent, fontSize: 12, letterSpacing: 0.4, fontWeight: "800" },
  locationRow: { flexDirection: "row", alignItems: "center", marginTop: 2 },
  locationText: { color: COLORS.text, fontSize: 16, fontWeight: "600", marginRight: 4 },
  greeting: { marginTop: 18, fontSize: 22, color: COLORS.text },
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
  searchInput: { flex: 1, fontSize: 16, color: COLORS.text },
  sectionHeader: {
    marginTop: 22,
    marginBottom: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sectionTitle: { fontSize: 22, color: COLORS.text, fontWeight: "700" },
  seeAllRow: { flexDirection: "row", alignItems: "center" },
  seeAll: { color: COLORS.sub, fontSize: 15, marginRight: 4 },
  empty: { alignItems: "center", paddingVertical: 32, gap: 8 },
  emptyTitle: { fontSize: 16, fontWeight: "600", color: COLORS.text, textAlign: "center" },
  emptyLink: { fontSize: 15, fontWeight: "700", color: COLORS.accent },
});
