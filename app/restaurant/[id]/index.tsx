// app/restaurant/[id]/index.tsx
// Native menu for a restaurant: sections of items, add/adjust quantities, and a
// sticky "View cart" bar. The restaurant's own website is one tap away.
import { Feather, Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React from "react";
import { Pressable, SectionList, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import QuantityStepper from "../../../components/QuantityStepper";
import RestaurantImage from "../../../components/RestaurantImage";
import { getMenu, type MenuItem } from "../../../constants/menus";
import { formatEta, formatRating, getRestaurant } from "../../../constants/restaurants";
import { useCart } from "../../../lib/cart";
import { formatPrice } from "../../../lib/money";

const COLORS = {
  bg: "#F3F3F5",
  card: "#FFFFFF",
  text: "#1D1D1F",
  sub: "#6E6E73",
  accent: "#FF8F2C",
  accentSoft: "#FFF1E3",
  divider: "#ECECEE",
  green: "#22A55A",
  red: "#E5484D",
};

export default function RestaurantMenuScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const cart = useCart();

  const restaurant = getRestaurant(typeof id === "string" ? id : undefined);
  const goBack = () => (router.canGoBack() ? router.back() : router.replace("/"));

  if (!restaurant) {
    return (
      <View style={[styles.center, { paddingTop: insets.top }]}>
        <Feather name="alert-circle" size={36} color={COLORS.sub} />
        <Text style={styles.missingTitle}>Restaurant not found</Text>
        <Text style={styles.missingText}>This link doesn&apos;t match any restaurant.</Text>
        <Pressable style={styles.primaryBtn} onPress={goBack} accessibilityRole="button">
          <Text style={styles.primaryBtnText}>Back to restaurants</Text>
        </Pressable>
      </View>
    );
  }

  const sections = getMenu(restaurant.id).map((s) => ({ title: s.title, data: s.items }));
  const cartIsThisRestaurant = cart.state.restaurantId === restaurant.id;
  const showCartBar = cartIsThisRestaurant && cart.itemCount > 0;

  const add = (item: MenuItem) => void cart.addItem(restaurant, item);

  const header = (
    <View>
      <RestaurantImage uri={restaurant.image} name={restaurant.name} style={styles.hero} />
      <View style={styles.infoCard}>
        <Text style={styles.name}>{restaurant.name}</Text>
        <Text style={styles.desc}>{restaurant.description}</Text>
        <View style={styles.metaRow}>
          <View style={styles.metaItem}>
            <Ionicons name="star-outline" size={18} color={COLORS.accent} />
            <Text style={styles.metaText}>{formatRating(restaurant)}</Text>
            {!!restaurant.ratingCount && <Text style={styles.metaSub}>({restaurant.ratingCount})</Text>}
          </View>
          <View style={styles.metaItem}>
            <MaterialCommunityIcons name="truck-fast-outline" size={18} color={COLORS.accent} />
            <Text style={styles.metaText}>
              {restaurant.deliveryFee === 0 ? "Free" : formatPrice(restaurant.deliveryFee)}
            </Text>
          </View>
          <View style={styles.metaItem}>
            <Ionicons name="time-outline" size={18} color={COLORS.accent} />
            <Text style={styles.metaText}>{formatEta(restaurant)}</Text>
          </View>
        </View>
        <View style={styles.infoRow}>
          <View style={[styles.statusDot, { backgroundColor: restaurant.isOpen ? COLORS.green : COLORS.red }]} />
          <Text style={[styles.status, { color: restaurant.isOpen ? COLORS.green : COLORS.red }]}>
            {restaurant.isOpen ? "Open now" : "Closed"}
          </Text>
          <View style={{ flex: 1 }} />
          <Pressable
            style={styles.websiteBtn}
            onPress={() => router.push({ pathname: "/restaurant/[id]/website", params: { id: restaurant.id } })}
            accessibilityRole="button"
            accessibilityLabel={`Open ${restaurant.name} website`}
          >
            <Feather name="globe" size={15} color={COLORS.accent} />
            <Text style={styles.websiteText}>Website</Text>
          </Pressable>
        </View>
        {!restaurant.isOpen && (
          <Text style={styles.closedNote}>This restaurant is closed right now. You can browse the menu, but not order.</Text>
        )}
      </View>
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.bg }}>
      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={header}
        stickySectionHeadersEnabled={false}
        contentContainerStyle={{ paddingBottom: (showCartBar ? 100 : 24) + insets.bottom }}
        ListEmptyComponent={
          <Text style={[styles.missingText, { marginTop: 24 }]}>This restaurant hasn&apos;t added a menu yet.</Text>
        }
        renderSectionHeader={({ section }) => <Text style={styles.sectionTitle}>{section.title}</Text>}
        renderItem={({ item, index, section }) => {
          const qty = cartIsThisRestaurant ? cart.quantityOf(item.id) : 0;
          const first = index === 0;
          const last = index === section.data.length - 1;
          return (
            <View
              style={[
                styles.itemRow,
                first && styles.itemFirst,
                last && styles.itemLast,
                !last && styles.itemDivider,
              ]}
            >
              <View style={{ flex: 1, paddingRight: 12 }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                  <Text style={styles.itemName}>{item.name}</Text>
                  {item.popular && (
                    <View style={styles.popular}>
                      <Text style={styles.popularText}>Popular</Text>
                    </View>
                  )}
                </View>
                {!!item.description && (
                  <Text style={styles.itemDesc} numberOfLines={2}>
                    {item.description}
                  </Text>
                )}
                <Text style={styles.itemPrice}>{formatPrice(item.price)}</Text>
              </View>

              {!restaurant.isOpen ? null : qty > 0 ? (
                <QuantityStepper
                  quantity={qty}
                  itemName={item.name}
                  onDecrement={() => cart.setQuantity(item.id, qty - 1)}
                  onIncrement={() => add(item)}
                />
              ) : (
                <Pressable
                  style={styles.addBtn}
                  onPress={() => add(item)}
                  accessibilityRole="button"
                  accessibilityLabel={`Add ${item.name}`}
                >
                  <Feather name="plus" size={20} color="#fff" />
                </Pressable>
              )}
            </View>
          );
        }}
      />

      {/* Back button over the hero image */}
      <Pressable
        accessibilityLabel="Back to restaurants"
        accessibilityRole="button"
        style={[styles.backButton, { top: insets.top + 10 }]}
        onPress={goBack}
      >
        <Feather name="chevron-left" size={24} color="#0F172A" />
      </Pressable>

      {showCartBar && (
        <View style={[styles.cartBarWrap, { paddingBottom: insets.bottom + 12 }]}>
          <Pressable
            style={styles.cartBar}
            onPress={() => router.dismissTo("/cart")}
            accessibilityRole="button"
            accessibilityLabel={`View cart, ${cart.itemCount} items, ${formatPrice(cart.subtotal)}`}
          >
            <View style={styles.cartCount}>
              <Text style={styles.cartCountText}>{cart.itemCount}</Text>
            </View>
            <Text style={styles.cartBarText}>View cart</Text>
            <View style={{ flex: 1 }} />
            <Text style={styles.cartBarText}>{formatPrice(cart.subtotal)}</Text>
            <Ionicons name="chevron-forward" size={18} color="#fff" />
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24, backgroundColor: COLORS.bg },
  missingTitle: { marginTop: 12, fontSize: 20, fontWeight: "700", color: COLORS.text, textAlign: "center" },
  missingText: { marginTop: 6, fontSize: 15, color: COLORS.sub, textAlign: "center" },
  primaryBtn: {
    marginTop: 20,
    height: 50,
    paddingHorizontal: 24,
    borderRadius: 18,
    backgroundColor: COLORS.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryBtnText: { color: "#fff", fontSize: 16, fontWeight: "800" },

  hero: { width: "100%", height: 240 },
  infoCard: {
    marginTop: -28,
    marginHorizontal: 16,
    padding: 16,
    backgroundColor: COLORS.card,
    borderRadius: 24,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  name: { fontSize: 24, fontWeight: "800", color: COLORS.text },
  desc: { marginTop: 4, fontSize: 15, color: COLORS.sub },
  infoRow: { marginTop: 12, flexDirection: "row", alignItems: "center" },
  metaRow: { marginTop: 10, flexDirection: "row", alignItems: "center", gap: 18 },
  metaItem: { flexDirection: "row", alignItems: "center", gap: 6 },
  metaText: { fontSize: 15, color: COLORS.text, fontWeight: "600" },
  metaSub: { fontSize: 14, color: COLORS.sub, marginLeft: -2 },
  statusDot: { width: 8, height: 8, borderRadius: 4, marginRight: 6 },
  status: { fontSize: 14, fontWeight: "700" },
  websiteBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.accentSoft,
  },
  websiteText: { color: COLORS.accent, fontWeight: "700", fontSize: 14 },
  closedNote: { marginTop: 10, fontSize: 13.5, color: COLORS.red },

  sectionTitle: { marginTop: 24, marginBottom: 10, marginHorizontal: 20, fontSize: 20, fontWeight: "800", color: COLORS.text },
  itemRow: {
    marginHorizontal: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: COLORS.card,
    flexDirection: "row",
    alignItems: "center",
  },
  itemFirst: { borderTopLeftRadius: 20, borderTopRightRadius: 20 },
  itemLast: { borderBottomLeftRadius: 20, borderBottomRightRadius: 20 },
  itemDivider: { borderBottomWidth: 1, borderBottomColor: COLORS.divider },
  itemName: { fontSize: 16, fontWeight: "700", color: COLORS.text, flexShrink: 1 },
  itemDesc: { marginTop: 3, fontSize: 13.5, color: COLORS.sub },
  itemPrice: { marginTop: 6, fontSize: 15, fontWeight: "700", color: COLORS.text },
  popular: { backgroundColor: COLORS.accentSoft, borderRadius: 8, paddingHorizontal: 6, paddingVertical: 2 },
  popularText: { fontSize: 11, fontWeight: "800", color: COLORS.accent },
  addBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.accent,
    alignItems: "center",
    justifyContent: "center",
  },

  backButton: {
    position: "absolute",
    left: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.9)",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
  },

  cartBarWrap: { position: "absolute", left: 0, right: 0, bottom: 0, paddingHorizontal: 16, paddingTop: 12 },
  cartBar: {
    height: 56,
    borderRadius: 18,
    backgroundColor: "#0E1B3D",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    gap: 10,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  cartCount: {
    minWidth: 26,
    height: 26,
    borderRadius: 13,
    paddingHorizontal: 6,
    backgroundColor: COLORS.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  cartCountText: { color: "#fff", fontWeight: "800", fontSize: 13 },
  cartBarText: { color: "#fff", fontSize: 16, fontWeight: "800" },
});
