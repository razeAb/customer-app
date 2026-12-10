// app/(drawer)/_layout.tsx
import { Feather, Ionicons } from "@expo/vector-icons";
import { DrawerContentComponentProps, DrawerContentScrollView } from "@react-navigation/drawer";
import { useRouter, useSegments } from "expo-router";
import { Drawer } from "expo-router/drawer";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

const COLORS = {
  text: "#1D1D1F",
  sub: "#6E6E73",
  accent: "#FF8F2C",
  activeBg: "#FFF1E3",
  divider: "#ECECEE",
};

type Item = {
  label: string;
  icon: React.ComponentProps<typeof Ionicons>["name"];
  href: "/" | "/orders" | "/cart" | "/profile";
  segment: string; // last route segment that marks this item as active
};

const ITEMS: Item[] = [
  { label: "Home", icon: "home-outline", href: "/", segment: "index" },
  { label: "Orders", icon: "receipt-outline", href: "/orders", segment: "orders" },
  { label: "Cart", icon: "cart-outline", href: "/cart", segment: "cart" },
  { label: "Profile", icon: "person-circle-outline", href: "/profile", segment: "profile" },
];

function DrawerContent(props: DrawerContentComponentProps) {
  const router = useRouter();
  const segments = useSegments() as string[];
  const current = segments[segments.length - 1] ?? "index";
  const activeSegment = current === "(tabs)" ? "index" : current;

  const go = (href: Item["href"]) => {
    props.navigation.closeDrawer();
    router.navigate(href);
  };

  return (
    <DrawerContentScrollView {...props} contentContainerStyle={{ paddingTop: 24 }}>
      <View style={styles.header}>
        <Text style={styles.brand}>Yarka Eats</Text>
        <Text style={styles.subtitle}>Order from restaurants near you</Text>
      </View>

      {ITEMS.map((item) => {
        const active = activeSegment === item.segment;
        return (
          <Pressable
            key={item.href}
            onPress={() => go(item.href)}
            style={[styles.item, active && { backgroundColor: COLORS.activeBg }]}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
          >
            <Ionicons name={item.icon} size={22} color={active ? COLORS.accent : COLORS.sub} />
            <Text style={[styles.itemLabel, active && { color: COLORS.accent }]}>{item.label}</Text>
          </Pressable>
        );
      })}

      <View style={styles.divider} />

      <Pressable
        onPress={() => {
          props.navigation.closeDrawer();
          router.push("/login");
        }}
        style={styles.item}
        accessibilityRole="button"
      >
        <Feather name="log-in" size={22} color={COLORS.sub} />
        <Text style={styles.itemLabel}>Sign in</Text>
      </Pressable>
    </DrawerContentScrollView>
  );
}

export default function DrawerLayout() {
  return (
    <Drawer
      drawerContent={(props) => <DrawerContent {...props} />}
      screenOptions={{
        headerShown: false,
        drawerType: "front",
        swipeEdgeWidth: 40,
      }}
    >
      <Drawer.Screen name="(tabs)" options={{ title: "Home" }} />
    </Drawer>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 16, paddingBottom: 20 },
  brand: { fontSize: 24, fontWeight: "800", color: COLORS.text },
  subtitle: { marginTop: 4, fontSize: 14, color: COLORS.sub },
  item: {
    flexDirection: "row",
    alignItems: "center",
    columnGap: 14,
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginHorizontal: 8,
    marginVertical: 2,
    borderRadius: 14,
  },
  itemLabel: { fontSize: 16, fontWeight: "600", color: COLORS.text },
  divider: { height: 1, backgroundColor: COLORS.divider, marginVertical: 12, marginHorizontal: 16 },
});
