// components/RestaurantImage.tsx
// Restaurant cover image with a fallback (restaurant initial on a tinted tile)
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
  fallback: { backgroundColor: "#FFE3C7", alignItems: "center", justifyContent: "center" },
  initial: { fontSize: 64, fontWeight: "800", color: "#FF8F2C" },
});
