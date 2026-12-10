// app/(drawer)/(tabs)/orders.tsx
import { Feather } from "@expo/vector-icons";
import { DrawerActions } from "@react-navigation/native";
import { useNavigation, useRouter } from "expo-router";
import React from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import PlaceholderScreen from "../../../components/PlaceholderScreen";
import { formatPrice } from "../../../lib/money";
import { formatOrderTime, STATUS_LABELS, useOrders } from "../../../lib/orders";

const COLORS = {
  bg: "#F3F3F5",
  card: "#FFFFFF",
  text: "#1D1D1F",
  sub: "#6E6E73",
  accent: "#FF8F2C",
  accentSoft: "#FFF1E3",
};

export default function OrdersScreen() {
  const navigation = useNavigation();
  const router = useRouter();
  const { orders } = useOrders();

  if (orders.length === 0) {
    return <PlaceholderScreen title="Orders" icon="receipt-outline" message="You have no orders yet." />;
  }

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <FlatList
        data={orders}
        keyExtractor={(o) => o.id}
        contentContainerStyle={{ padding: 16, paddingBottom: 24 }}
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        ListHeaderComponent={
          <View style={styles.topRow}>
            <Pressable
              style={styles.menuBtn}
              onPress={() => navigation.dispatch(DrawerActions.openDrawer())}
              accessibilityRole="button"
              accessibilityLabel="Open menu"
            >
              <Feather name="menu" size={22} color="#0F172A" />
            </Pressable>
            <Text style={styles.title}>Orders</Text>
          </View>
        }
        renderItem={({ item }) => {
          const count = item.lines.reduce((n, l) => n + l.quantity, 0);
          return (
            <Pressable
              style={styles.card}
              onPress={() => router.push({ pathname: "/order/[id]", params: { id: item.id } })}
              accessibilityRole="button"
              accessibilityLabel={`Order ${item.id} from ${item.restaurantName}`}
            >
              <View style={styles.cardTop}>
                <Text style={styles.restaurant} numberOfLines={1}>
                  {item.restaurantName}
                </Text>
                <View style={styles.statusPill}>
                  <Text style={styles.statusText}>{STATUS_LABELS[item.status]}</Text>
                </View>
              </View>
              <Text style={styles.meta}>
                #{item.id} · {formatOrderTime(item.createdAt)}
              </Text>
              <Text style={styles.items} numberOfLines={1}>
                {item.lines.map((l) => `${l.quantity}× ${l.name}`).join(", ")}
              </Text>
              <View style={styles.cardBottom}>
                <Text style={styles.meta}>
                  {count} {count === 1 ? "item" : "items"}
                </Text>
                <Text style={styles.total}>{formatPrice(item.total)}</Text>
              </View>
            </Pressable>
          );
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  topRow: { flexDirection: "row", alignItems: "center", columnGap: 12, marginBottom: 16 },
  menuBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.card,
    alignItems: "center",
    justifyContent: "center",
  },
  title: { fontSize: 22, fontWeight: "700", color: COLORS.text },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 24,
    padding: 16,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },
  cardTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10 },
  restaurant: { flex: 1, fontSize: 18, fontWeight: "700", color: COLORS.text },
  statusPill: { backgroundColor: COLORS.accentSoft, paddingHorizontal: 10, height: 26, borderRadius: 13, justifyContent: "center" },
  statusText: { fontSize: 12.5, fontWeight: "700", color: COLORS.accent },
  meta: { marginTop: 4, fontSize: 13.5, color: COLORS.sub },
  items: { marginTop: 8, fontSize: 15, color: COLORS.text },
  cardBottom: { marginTop: 8, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  total: { fontSize: 17, fontWeight: "800", color: COLORS.text },
});
