// app/_layout.tsx
import { Stack } from "expo-router";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { CartProvider } from "../lib/cart";
import { OrdersProvider } from "../lib/orders";

// Root stack:
//  (drawer)   → side drawer that wraps the bottom tabs (Home / Orders / Cart / Profile)
//  restaurant → restaurant menu (and its website) pushed on top (swipe/back returns to tabs)
//  restaurants, categories → "See All" lists from Home
//  checkout, order/[id] → checkout flow and order details pushed on top
//  login, signup → auth screens pushed on top
export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <OrdersProvider>
        <CartProvider>
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="(drawer)" />
            <Stack.Screen name="restaurant" />
            <Stack.Screen name="restaurants" />
            <Stack.Screen name="categories" />
            <Stack.Screen name="checkout" />
            <Stack.Screen name="order/[id]" />
            <Stack.Screen name="login" />
            <Stack.Screen name="signup" />
          </Stack>
        </CartProvider>
      </OrdersProvider>
    </GestureHandlerRootView>
  );
}
