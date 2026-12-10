// app/(drawer)/(tabs)/cart.tsx
import { Feather, Ionicons } from "@expo/vector-icons";
import { DrawerActions } from "@react-navigation/native";
import { useNavigation, useRouter } from "expo-router";
import React from "react";
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import QuantityStepper from "../../../components/QuantityStepper";
import { useCart } from "../../../lib/cart";
import { confirm } from "../../../lib/confirm";
import { formatPrice } from "../../../lib/money";

const COLORS = {
  bg: "#F3F3F5",
  card: "#FFFFFF",
  text: "#1D1D1F",
  sub: "#6E6E73",
  accent: "#FF8F2C",
  accentSoft: "#FFF1E3",
  divider: "#ECECEE",
};

// Matches the "Free" delivery shown on the Home screen. Move to restaurant data when it varies.
const DELIVERY_FEE = 0;

export default function CartScreen() {
  const navigation = useNavigation();
  const router = useRouter();
  const cart = useCart();
  const { lines, restaurantId, restaurantName } = cart.state;
  const total = cart.subtotal + DELIVERY_FEE;

  const clearCart = async () => {
    if (await confirm("Clear cart?", "All items will be removed.", "Clear")) cart.clear();
  };

  const checkout = () => {
    // TODO: checkout screen (address, payment, place order)
    const msg = "Checkout is coming soon.";
    if (Platform.OS === "web") window.alert(msg);
    else Alert.alert("Almost there", msg);
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <View style={styles.topRow}>
        <Pressable
          style={styles.menuBtn}
          onPress={() => navigation.dispatch(DrawerActions.openDrawer())}
          accessibilityRole="button"
          accessibilityLabel="Open menu"
        >
          <Feather name="menu" size={22} color="#0F172A" />
        </Pressable>
        <Text style={styles.title}>Cart</Text>
        <View style={{ flex: 1 }} />
        {lines.length > 0 && (
          <Pressable onPress={clearCart} hitSlop={8} accessibilityRole="button" accessibilityLabel="Clear cart">
            <Text style={styles.clear}>Clear</Text>
          </Pressable>
        )}
      </View>

      {lines.length === 0 ? (
        <View style={styles.empty}>
          <View style={styles.emptyIcon}>
            <Ionicons name="cart-outline" size={40} color={COLORS.accent} />
          </View>
          <Text style={styles.emptyTitle}>Your cart is empty</Text>
          <Text style={styles.emptyText}>Pick a restaurant and add something tasty.</Text>
          <Pressable style={styles.secondaryBtn} onPress={() => router.navigate("/")} accessibilityRole="button">
            <Text style={styles.secondaryBtnText}>Browse restaurants</Text>
          </Pressable>
        </View>
      ) : (
        <>
          <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 24 }}>
            {/* Restaurant */}
            <Pressable
              style={styles.restaurantRow}
              onPress={() => restaurantId && router.push({ pathname: "/restaurant/[id]", params: { id: restaurantId } })}
              accessibilityRole="button"
              accessibilityLabel={`Back to ${restaurantName} menu`}
            >
              <Ionicons name="storefront-outline" size={20} color={COLORS.accent} />
              <Text style={styles.restaurantName} numberOfLines={1}>
                {restaurantName}
              </Text>
              <Text style={styles.addMore}>Add more</Text>
              <Feather name="chevron-right" size={18} color={COLORS.sub} />
            </Pressable>

            {/* Items */}
            <View style={styles.card}>
              {lines.map((line, i) => (
                <View key={line.itemId} style={[styles.lineRow, i < lines.length - 1 && styles.lineDivider]}>
                  <View style={{ flex: 1, paddingRight: 12 }}>
                    <Text style={styles.lineName}>{line.name}</Text>
                    <Text style={styles.linePrice}>{formatPrice(line.price)} each</Text>
                  </View>
                  <View style={{ alignItems: "flex-end", gap: 6 }}>
                    <QuantityStepper
                      quantity={line.quantity}
                      itemName={line.name}
                      onDecrement={() => cart.setQuantity(line.itemId, line.quantity - 1)}
                      onIncrement={() => cart.setQuantity(line.itemId, line.quantity + 1)}
                    />
                    <Text style={styles.lineTotal}>{formatPrice(line.price * line.quantity)}</Text>
                  </View>
                </View>
              ))}
            </View>

            {/* Summary */}
            <View style={[styles.card, { marginTop: 16 }]}>
              <View style={styles.sumRow}>
                <Text style={styles.sumLabel}>Subtotal</Text>
                <Text style={styles.sumValue}>{formatPrice(cart.subtotal)}</Text>
              </View>
              <View style={styles.sumRow}>
                <Text style={styles.sumLabel}>Delivery</Text>
                <Text style={styles.sumValue}>{DELIVERY_FEE === 0 ? "Free" : formatPrice(DELIVERY_FEE)}</Text>
              </View>
              <View style={[styles.sumRow, styles.totalRow]}>
                <Text style={styles.totalLabel}>Total</Text>
                <Text style={styles.totalValue}>{formatPrice(total)}</Text>
              </View>
            </View>
          </ScrollView>

          <View style={styles.footer}>
            <Pressable style={styles.primaryBtn} onPress={checkout} accessibilityRole="button">
              <Text style={styles.primaryBtnText}>Checkout · {formatPrice(total)}</Text>
            </Pressable>
          </View>
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  topRow: { flexDirection: "row", alignItems: "center", columnGap: 12, paddingHorizontal: 16, paddingTop: 12 },
  menuBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.card,
    alignItems: "center",
    justifyContent: "center",
  },
  title: { fontSize: 22, fontWeight: "700", color: COLORS.text },
  clear: { color: COLORS.accent, fontWeight: "700", fontSize: 15 },

  empty: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 24 },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.accentSoft,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  emptyTitle: { fontSize: 18, fontWeight: "700", color: COLORS.text },
  emptyText: { marginTop: 6, fontSize: 15, color: COLORS.sub, textAlign: "center" },
  secondaryBtn: {
    marginTop: 20,
    height: 46,
    paddingHorizontal: 20,
    borderRadius: 16,
    backgroundColor: COLORS.accentSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryBtnText: { color: COLORS.accent, fontSize: 15, fontWeight: "800" },

  restaurantRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: COLORS.card,
    borderRadius: 18,
    paddingHorizontal: 16,
    height: 52,
    marginBottom: 16,
  },
  restaurantName: { flex: 1, fontSize: 16, fontWeight: "700", color: COLORS.text },
  addMore: { fontSize: 14, color: COLORS.sub },

  card: { backgroundColor: COLORS.card, borderRadius: 20, paddingHorizontal: 16 },
  lineRow: { flexDirection: "row", alignItems: "center", paddingVertical: 14 },
  lineDivider: { borderBottomWidth: 1, borderBottomColor: COLORS.divider },
  lineName: { fontSize: 16, fontWeight: "700", color: COLORS.text },
  linePrice: { marginTop: 4, fontSize: 13.5, color: COLORS.sub },
  lineTotal: { fontSize: 15, fontWeight: "700", color: COLORS.text },

  sumRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 10 },
  sumLabel: { fontSize: 15, color: COLORS.sub },
  sumValue: { fontSize: 15, color: COLORS.text, fontWeight: "600" },
  totalRow: { borderTopWidth: 1, borderTopColor: COLORS.divider, paddingVertical: 14 },
  totalLabel: { fontSize: 17, fontWeight: "800", color: COLORS.text },
  totalValue: { fontSize: 17, fontWeight: "800", color: COLORS.text },

  footer: { padding: 16, paddingTop: 8, backgroundColor: COLORS.bg },
  primaryBtn: {
    height: 54,
    borderRadius: 18,
    backgroundColor: COLORS.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryBtnText: { color: "#fff", fontSize: 17, fontWeight: "800" },
});
