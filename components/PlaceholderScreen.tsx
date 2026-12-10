// components/PlaceholderScreen.tsx
// Simple screen used by tabs that are not built yet (Orders, Cart, Profile).
import { Feather, Ionicons } from "@expo/vector-icons";
import { DrawerActions } from "@react-navigation/native";
import { useNavigation } from "expo-router";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type Props = {
  title: string;
  icon: React.ComponentProps<typeof Ionicons>["name"];
  message: string;
};

export default function PlaceholderScreen({ title, icon, message }: Props) {
  const navigation = useNavigation();

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <View style={styles.surface}>
        <View style={styles.topRow}>
          <Pressable
            style={styles.menuBtn}
            onPress={() => navigation.dispatch(DrawerActions.openDrawer())}
            accessibilityRole="button"
            accessibilityLabel="Open menu"
          >
            <Feather name="menu" size={22} color="#0F172A" />
          </Pressable>
          <Text style={styles.title}>{title}</Text>
        </View>

        <View style={styles.empty}>
          <View style={styles.iconWrap}>
            <Ionicons name={icon} size={40} color="#FF8F2C" />
          </View>
          <Text style={styles.emptyText}>{message}</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#F3F3F5" },
  surface: {
    flex: 1,
    margin: 16,
    padding: 16,
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },
  topRow: { flexDirection: "row", alignItems: "center", columnGap: 12 },
  menuBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#F2F2F3",
    alignItems: "center",
    justifyContent: "center",
  },
  title: { fontSize: 22, fontWeight: "700", color: "#1D1D1F" },
  empty: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 24 },
  iconWrap: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#FFF1E3",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  emptyText: { fontSize: 16, color: "#6E6E73", textAlign: "center" },
});
