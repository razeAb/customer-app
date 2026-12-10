// app/order/[id].tsx
// Order details. Right after checkout (?placed=1) it shows a "Order placed!" confirmation.
import { Feather, Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { formatEta, getRestaurant } from "../../constants/restaurants";
import { formatPrice } from "../../lib/money";
import { formatOrderTime, PAYMENT_LABELS, STATUS_LABELS, useOrders } from "../../lib/orders";

const COLORS = {
  bg: "#F3F3F5",
  card: "#FFFFFF",
  text: "#1D1D1F",
  sub: "#6E6E73",
  accent: "#FF8F2C",
  accentSoft: "#FFF1E3",
  divider: "#ECECEE",
  green: "#22A55A",
  greenSoft: "#E3F6EA",
};

export default function OrderScreen() {
  const { id, placed } = useLocalSearchParams<{ id?: string; placed?: string }>();
  const router = useRouter();
  const { getOrder } = useOrders();
  const order = typeof id === "string" ? getOrder(id) : undefined;
  const justPlaced = placed === "1";
  const restaurant = order ? getRestaurant(order.restaurantId) : undefined;
  const eta = restaurant ? formatEta(restaurant) : "20 min";

  const close = () => (justPlaced || !router.canGoBack() ? router.replace("/") : router.back());

  const header = (
    <View style={styles.topRow}>
      <Pressable
        style={styles.circleBtn}
        onPress={close}
        accessibilityRole="button"
        accessibilityLabel={justPlaced ? "Close" : "Back"}
      >
        <Feather name={justPlaced ? "x" : "chevron-left"} size={22} color="#0F172A" />
      </Pressable>
      <Text style={styles.title}>{order ? `Order #${order.id}` : "Order"}</Text>
    </View>
  );

  if (!order) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={{ padding: 16 }}>{header}</View>
        <View style={styles.center}>
          <Feather name="alert-circle" size={36} color={COLORS.sub} />
          <Text style={styles.bigTitle}>Order not found</Text>
          <Text style={styles.subText}>It may have been placed before the app was restarted.</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 24 }}>
        {header}

        {/* Status */}
        <View style={[styles.surface, { alignItems: "center" }]}>
          <View style={styles.checkCircle}>
            <Ionicons name="checkmark" size={40} color={COLORS.green} />
          </View>
          <Text style={styles.bigTitle}>{justPlaced ? "Order placed!" : STATUS_LABELS[order.status]}</Text>
          <Text style={styles.subText}>
            {order.restaurantName} received your order.{"\n"}Estimated delivery: {eta}
          </Text>
          <View style={styles.statusPill}>
            <View style={styles.statusDot} />
            <Text style={styles.statusText}>{STATUS_LABELS[order.status]}</Text>
          </View>
        </View>

        {/* Delivery */}
        <View style={styles.surface}>
          <Text style={styles.cardTitle}>Delivery</Text>
          <InfoRow icon="map-pin" text={`${order.delivery.street}, ${order.delivery.city}`} />
          <InfoRow icon="user" text={`${order.delivery.name} · ${order.delivery.phone}`} />
          {!!order.delivery.notes && <InfoRow icon="message-square" text={order.delivery.notes} />}
          <InfoRow icon="credit-card" text={PAYMENT_LABELS[order.payment]} />
          <InfoRow icon="clock" text={`Placed ${formatOrderTime(order.createdAt)}`} />
        </View>

        {/* Items */}
        <View style={styles.surface}>
          <Text style={styles.cardTitle}>{order.restaurantName}</Text>
          {order.lines.map((l) => (
            <View key={l.itemId} style={styles.sumRow}>
              <Text style={styles.sumItem}>
                <Text style={{ fontWeight: "800", color: COLORS.accent }}>{l.quantity}× </Text>
                {l.name}
              </Text>
              <Text style={styles.sumValue}>{formatPrice(l.price * l.quantity)}</Text>
            </View>
          ))}
          <View style={styles.divider} />
          <View style={styles.sumRow}>
            <Text style={styles.sumLabel}>Delivery</Text>
            <Text style={styles.sumValue}>{order.deliveryFee === 0 ? "Free" : formatPrice(order.deliveryFee)}</Text>
          </View>
          <View style={styles.sumRow}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalLabel}>{formatPrice(order.total)}</Text>
          </View>
        </View>

        {justPlaced && (
          <>
            <Pressable style={styles.primaryBtn} onPress={() => router.replace("/")} accessibilityRole="button">
              <Text style={styles.primaryBtnText}>Back to home</Text>
            </Pressable>
            <Pressable style={styles.secondaryBtn} onPress={() => router.dismissTo("/orders")} accessibilityRole="button">
              <Text style={styles.secondaryBtnText}>View my orders</Text>
            </Pressable>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function InfoRow({ icon, text }: { icon: React.ComponentProps<typeof Feather>["name"]; text: string }) {
  return (
    <View style={styles.infoRow}>
      <Feather name={icon} size={18} color={COLORS.sub} />
      <Text style={styles.infoText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24 },
  topRow: { flexDirection: "row", alignItems: "center", columnGap: 12, marginBottom: 16 },
  circleBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.card,
    alignItems: "center",
    justifyContent: "center",
  },
  title: { fontSize: 22, fontWeight: "700", color: COLORS.text },
  surface: {
    backgroundColor: COLORS.card,
    borderRadius: 24,
    padding: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },
  checkCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: COLORS.greenSoft,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
  },
  bigTitle: { marginTop: 12, fontSize: 22, fontWeight: "800", color: COLORS.text, textAlign: "center" },
  subText: { marginTop: 6, fontSize: 15, color: COLORS.sub, textAlign: "center", lineHeight: 21 },
  statusPill: {
    marginTop: 14,
    marginBottom: 4,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: COLORS.accentSoft,
    paddingHorizontal: 12,
    height: 30,
    borderRadius: 15,
  },
  statusDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.accent },
  statusText: { fontSize: 13.5, fontWeight: "700", color: COLORS.accent },
  cardTitle: { fontSize: 18, fontWeight: "800", color: COLORS.text, marginBottom: 6 },
  infoRow: { flexDirection: "row", alignItems: "flex-start", columnGap: 10, paddingVertical: 6 },
  infoText: { flex: 1, fontSize: 15, color: COLORS.text },
  sumRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 6 },
  sumItem: { flex: 1, paddingRight: 12, fontSize: 15, color: COLORS.text },
  sumLabel: { fontSize: 15, color: COLORS.sub },
  sumValue: { fontSize: 15, color: COLORS.text, fontWeight: "600" },
  totalLabel: { fontSize: 17, fontWeight: "800", color: COLORS.text },
  divider: { height: 1, backgroundColor: COLORS.divider, marginVertical: 8 },
  primaryBtn: {
    height: 54,
    borderRadius: 18,
    backgroundColor: COLORS.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryBtnText: { color: "#fff", fontSize: 17, fontWeight: "800" },
  secondaryBtn: {
    marginTop: 10,
    height: 50,
    borderRadius: 18,
    backgroundColor: COLORS.accentSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryBtnText: { color: COLORS.accent, fontSize: 16, fontWeight: "800" },
});
