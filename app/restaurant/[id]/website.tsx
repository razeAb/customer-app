// app/restaurant/[id]/website.tsx
// The restaurant's own website in an in-app browser.
import { Feather } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";
import { getRestaurant } from "../../../constants/restaurants";

/** Only ever load https URLs; anything else is treated as missing. */
function safeHttpsUrl(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  try {
    const u = new URL(raw);
    return u.protocol === "https:" ? u.toString() : undefined;
  } catch {
    return undefined;
  }
}

export default function RestaurantWebsiteScreen() {
  // Only the id is read from the route. The website URL always comes from our own
  // restaurant list, so a deep link like customerapp://restaurant/1?url=... can't
  // make the app load an arbitrary site.
  const { id } = useLocalSearchParams<{ id?: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const restaurant = getRestaurant(typeof id === "string" ? id : undefined);
  const url = safeHttpsUrl(restaurant?.url);

  const goBack = () => (router.canGoBack() ? router.back() : router.replace("/"));

  const backButton = (
    <Pressable
      accessibilityLabel="Back to menu"
      accessibilityRole="button"
      style={[styles.backButton, { top: insets.top + 10 }]}
      onPress={goBack}
    >
      <Feather name="chevron-left" size={24} color="#0F172A" />
    </Pressable>
  );

  if (!restaurant || !url) {
    return (
      <View style={[styles.center, { paddingTop: insets.top }]}>
        <Feather name="alert-circle" size={36} color="#6E6E73" />
        <Text style={styles.missingTitle}>{restaurant ? restaurant.name : "Restaurant not found"}</Text>
        <Text style={styles.missingText}>
          {restaurant ? "This restaurant's page isn't available right now." : "This link doesn't match any restaurant."}
        </Text>
        <Pressable style={styles.primaryBtn} onPress={goBack} accessibilityRole="button">
          <Text style={styles.primaryBtnText}>Go back</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <>
      <WebView
        style={{ marginTop: insets.top }}
        source={{ uri: url }}
        startInLoadingState
        renderLoading={() => (
          <View style={styles.loading}>
            <ActivityIndicator size="large" />
          </View>
        )}
      />
      {backButton}
    </>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24, backgroundColor: "#F3F3F5" },
  loading: { ...StyleSheet.absoluteFillObject, alignItems: "center", justifyContent: "center", backgroundColor: "#fff" },
  missingTitle: { marginTop: 12, fontSize: 20, fontWeight: "700", color: "#1D1D1F", textAlign: "center" },
  missingText: { marginTop: 6, fontSize: 15, color: "#6E6E73", textAlign: "center" },
  primaryBtn: {
    marginTop: 20,
    height: 50,
    paddingHorizontal: 24,
    borderRadius: 18,
    backgroundColor: "#FF8F2C",
    alignItems: "center",
    justifyContent: "center",
  },
  primaryBtnText: { color: "#fff", fontSize: 16, fontWeight: "800" },
  backButton: {
    position: "absolute",
    left: 16,
    zIndex: 2,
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
});
