// components/RestaurantImage.tsx
// Restaurant cover image. Falls back to the original grey placeholder (with a subtle initial)
// when there is no image or it fails to load.
import React, { useState } from "react";
import { Image, StyleProp, StyleSheet, Text, View, ViewStyle } from "react-native";

type Props = {
  uri?: string;
  name: string;
  style?: StyleProp<ViewStyle>;
};

export default function RestaurantImage({ uri, name, style }: Props) {
  const [failed, setFailed] = useState(false);

  if (!uri || failed) {
    return (
      <View style={[styles.fallback, style]} accessibilityRole="image" accessibilityLabel={name}>
        <Text style={styles.initial}>{name.trim().charAt(0).toUpperCase() || "?"}</Text>
      </View>
    );
  }

  return (
    <Image
      source={{ uri }}
      style={[styles.image, style as any]}
      resizeMode="cover"
      onError={() => setFailed(true)}
      accessibilityLabel={name}
    />
  );
}

const styles = StyleSheet.create({
  image: { backgroundColor: "#C0CAD6" },
  fallback: { backgroundColor: "#C0CAD6", alignItems: "center", justifyContent: "center" },
  initial: { fontSize: 56, fontWeight: "800", color: "rgba(255,255,255,0.7)" },
});
