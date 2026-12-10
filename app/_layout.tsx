// app/_layout.tsx
import { Stack } from "expo-router";
import { GestureHandlerRootView } from "react-native-gesture-handler";

// Root stack:
//  (drawer)   → side drawer that wraps the bottom tabs (Home / Orders / Cart / Profile)
//  restaurant → full-screen restaurant page pushed on top (swipe/back returns to tabs)
//  login, signup → auth screens pushed on top
export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(drawer)" />
        <Stack.Screen name="restaurant" />
        <Stack.Screen name="login" />
        <Stack.Screen name="signup" />
      </Stack>
    </GestureHandlerRootView>
  );
}
