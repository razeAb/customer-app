// app/(drawer)/(tabs)/index.tsx
import { Feather, Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { DrawerActions } from "@react-navigation/native";
import { useNavigation, useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
import { FlatList, Keyboard, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import RestaurantImage from "../../../components/RestaurantImage";
import { CATEGORIES, type Category, type Restaurant, restaurants } from "../../../constants/restaurants";
import { type CategoryFilter, filterRestaurants } from "../../../lib/filterRestaurants";

const SPACING = 16;
const RADIUS_LG = 24;
const RADIUS_MD = 16;
const COLORS = {
  bg: "#F3F3F5",
  card: "#FFFFFF",
  text: "#1D1D1F",
  sub: "#6E6E73",
  accent: "#FF8F2C",
  pillOn: "#FFD37E",
  pillOff: "#FFFFFF",
  pillIconOn: "#FFFFFF",
  pillIconOff: "#E5ECF2",
  searchBg: "#F2F2F3",
  divider: "#ECECEE",
  iconDark: "#0F172A",
};

const ALL_PILL = { id: "all" as const, label: "All" };

function CategoryIcon({ icon, color }: { icon: Category["icon"] | null; color: string }) {
  if (!icon) return <Ionicons name="apps-outline" size={18} color={color} />;
  return icon.set === "mci" ? (
    <MaterialCommunityIcons name={icon.name} size={18} color={color} />
  ) : (
    <Ionicons name={icon.name} size={18} color={color} />
  );
}

export default function HomeScreen() {
  const router = useRouter();
  const navigation = useNavigation();

  const [activeCategory, setActiveCategory] = useState<CategoryFilter>("all");
  const [query, setQuery] = useState("");

  const openRestaurants = useMemo(() => restaurants.filter((r) => r.isOpen), []);

  // Only show categories that at least one open restaurant actually serves.
  const categories = useMemo(
    () => CATEGORIES.filter((c) => openRestaurants.some((r) => r.categories.includes(c.id))),
    [openRestaurants],
  );

  const results = useMemo(
    () => filterRestaurants(openRestaurants, query, activeCategory),
    [openRestaurants, query, activeCategory],
  );

  const isFiltering = query.trim().length > 0 || activeCategory !== "all";

  const handleOpenRestaurant = (item: Restaurant) => {
    Keyboard.dismiss();
    router.push({ pathname: "/restaurant/[id]", params: { id: item.id } });
  };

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
              accessibilityLabel="Open cart"
            >
              <Ionicons name="bag-outline" size={22} color="#fff" />
              <View style={styles.badge}>
                <Text style={styles.badgeText}>2</Text>
              </View>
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
            <Pressable style={styles.seeAllRow}>
              <Text style={styles.seeAll}>See All</Text>
              <Feather name="chevron-right" size={18} color={COLORS.sub} />
            </Pressable>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingVertical: 8 }}
            keyboardShouldPersistTaps="handled"
          >
            {[ALL_PILL, ...categories].map((cat) => {
              const active = activeCategory === cat.id;
              return (
                <Pressable
                  key={cat.id}
                  onPress={() => setActiveCategory(active && cat.id !== "all" ? "all" : cat.id)}
                  style={[styles.pill, { backgroundColor: active ? COLORS.pillOn : COLORS.pillOff }, styles.shadowSm]}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  accessibilityLabel={`${cat.label} category`}
                >
                  <View style={[styles.pillIconWrap, { backgroundColor: active ? COLORS.pillIconOn : COLORS.pillIconOff }]}>
                    <CategoryIcon icon={"icon" in cat ? cat.icon : null} color={active ? COLORS.accent : "#8FA2B2"} />
                  </View>
                  <Text style={[styles.pillLabel, { fontWeight: active ? "700" : "600" }]}>{cat.label}</Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {/* Open Restaurants */}
          <View style={[styles.sectionHeader, { marginTop: 8 }]}>
            <Text style={styles.sectionTitle}>{isFiltering ? `Results (${results.length})` : "Open Restaurants"}</Text>
            {isFiltering ? (
              <Pressable style={styles.seeAllRow} onPress={clearFilters} accessibilityRole="button">
                <Text style={styles.seeAll}>Clear</Text>
                <Feather name="x" size={16} color={COLORS.sub} />
              </Pressable>
            ) : (
              <Pressable style={styles.seeAllRow}>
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
            renderItem={({ item }) => (
              <Pressable
                onPress={() => handleOpenRestaurant(item)}
                style={styles.restBody}
                accessibilityRole="button"
                accessibilityLabel={`Open ${item.name}`}
              >
                <RestaurantImage uri={item.image} name={item.name} style={styles.restImage} />
                <Text style={styles.restName}>{item.name}</Text>
                <Text style={styles.restSub} numberOfLines={1}>
                  {item.description}
                </Text>

                <View style={styles.metaRow}>
                  <View style={styles.metaItem}>
                    <Ionicons name="star-outline" size={18} color={COLORS.accent} />
                    <Text style={styles.metaText}>4.7</Text>
                  </View>
                  <View style={styles.metaItem}>
                    <MaterialCommunityIcons name="truck-fast-outline" size={18} color={COLORS.accent} />
                    <Text style={styles.metaText}>Free</Text>
                  </View>
                  <View style={styles.metaItem}>
                    <Ionicons name="time-outline" size={18} color={COLORS.accent} />
                    <Text style={styles.metaText}>20 min</Text>
                  </View>
                </View>
              </Pressable>
            )}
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
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  pillLabel: { fontSize: 16, color: COLORS.text },
  empty: { alignItems: "center", paddingVertical: 32, gap: 8 },
  emptyTitle: { fontSize: 16, fontWeight: "600", color: COLORS.text, textAlign: "center" },
  emptyLink: { fontSize: 15, fontWeight: "700", color: COLORS.accent },
  shadowSm: {
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },
  restBody: { paddingLeft: 10 }, // ← moves title, subtitle, and meta a bit right
  restImage: { width: "100%", height: 190, borderRadius: RADIUS_MD, overflow: "hidden" },
  restName: { marginTop: 12, fontSize: 22, fontWeight: "700", color: COLORS.text },
  restSub: { marginTop: 4, color: "#959AA5", fontSize: 15 },
  metaRow: { marginTop: 10, flexDirection: "row", alignItems: "center", gap: 18 },
  metaItem: { flexDirection: "row", alignItems: "center", gap: 6 },
  metaText: { fontSize: 15, color: COLORS.text, fontWeight: "600" },
});
