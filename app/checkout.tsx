// app/checkout.tsx
// Delivery details + payment method + order summary → place order.
// Visual style follows the login screen (surface card, grey input rows, orange primary button).
import { Feather, Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { getRestaurant } from "../constants/restaurants";
import { DELIVERY_FEE, useCart } from "../lib/cart";
import { formatPrice } from "../lib/money";
import { PAYMENT_LABELS, type PaymentMethod, useOrders } from "../lib/orders";
import { isValidIsraeliMobile } from "../lib/validation";

const SPACING = 16;
const COLORS = {
  bg: "#F3F3F5",
  card: "#FFFFFF",
  text: "#1D1D1F",
  sub: "#6E6E73",
  accent: "#FF8F2C",
  accentSoft: "#FFF1E3",
  surface2: "#F2F2F3",
  divider: "#ECECEE",
  danger: "#E5484D",
};

const CITY = "Yarka"; // matches "DELIVER TO yarka" on Home

const PAYMENT_OPTIONS: { id: PaymentMethod; icon: React.ComponentProps<typeof Ionicons>["name"]; hint: string }[] = [
  { id: "cash", icon: "cash-outline", hint: "Pay the courier in cash" },
  { id: "card_on_delivery", icon: "card-outline", hint: "Pay by card when the order arrives" },
];

export default function CheckoutScreen() {
  const router = useRouter();
  const cart = useCart();
  const { placeOrder } = useOrders();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [street, setStreet] = useState("");
  const [notes, setNotes] = useState("");
  const [payment, setPayment] = useState<PaymentMethod>("cash");
  const [triedSubmit, setTriedSubmit] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const { lines, restaurantId, restaurantName } = cart.state;
  const restaurant = getRestaurant(restaurantId ?? undefined);
  const total = cart.subtotal + DELIVERY_FEE;

  const errors = {
    name: name.trim() ? "" : "Please enter your name",
    phone: !phone.trim() ? "Please enter your phone number" : isValidIsraeliMobile(phone) ? "" : "Enter a valid mobile number, e.g. 050-1234567",
    street: street.trim() ? "" : "Please enter your street and house number",
  };
  const hasErrors = Object.values(errors).some(Boolean);
  const show = (field: keyof typeof errors) => (triedSubmit ? errors[field] : "");

  const goBack = () => (router.canGoBack() ? router.back() : router.replace("/cart"));

  const onPlaceOrder = async () => {
    setTriedSubmit(true);
    setSubmitError("");
    if (hasErrors || submitting || !restaurantId || !restaurantName) return;
    if (restaurant && !restaurant.isOpen) {
      setSubmitError(`${restaurantName} is closed right now. Please try again later.`);
      return;
    }
    try {
      setSubmitting(true);
      const order = await placeOrder({
        restaurantId,
        restaurantName,
        lines,
        subtotal: cart.subtotal,
        deliveryFee: DELIVERY_FEE,
        total,
        delivery: { name: name.trim(), phone: phone.trim(), street: street.trim(), city: CITY, notes: notes.trim() },
        payment,
      });
      router.replace({ pathname: "/order/[id]", params: { id: order.id, placed: "1" } });
      cart.clear();
    } catch (e) {
      console.error(e);
      setSubmitError("Couldn't place your order. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const header = (
    <View style={styles.topRow}>
      <Pressable style={styles.circleBtn} onPress={goBack} accessibilityRole="button" accessibilityLabel="Back to cart">
        <Feather name="chevron-left" size={24} color="#0F172A" />
      </Pressable>
      <Text style={styles.title}>Checkout</Text>
    </View>
  );

  if (lines.length === 0) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={{ padding: SPACING }}>{header}</View>
        <View style={styles.empty}>
          <Ionicons name="cart-outline" size={40} color={COLORS.accent} />
          <Text style={styles.emptyTitle}>Your cart is empty</Text>
          <Pressable style={styles.secondaryBtn} onPress={() => router.replace("/")} accessibilityRole="button">
            <Text style={styles.secondaryBtnText}>Browse restaurants</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <KeyboardAvoidingView behavior={Platform.select({ ios: "padding" })} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ padding: SPACING, paddingBottom: 24 }} keyboardShouldPersistTaps="handled">
          {header}

          {/* Delivery details */}
          <View style={styles.surface}>
            <Text style={styles.cardTitle}>Delivery details</Text>

            <View style={styles.inputWrap}>
              <Feather name="user" size={20} color={COLORS.sub} />
              <TextInput
                style={styles.input}
                placeholder="Full name"
                placeholderTextColor={COLORS.sub}
                value={name}
                onChangeText={setName}
                autoComplete="name"
                textContentType="name"
                returnKeyType="next"
                accessibilityLabel="Full name"
              />
            </View>
            {!!show("name") && <Text style={styles.errorText}>{show("name")}</Text>}

            <View style={styles.inputWrap}>
              <Feather name="phone" size={20} color={COLORS.sub} />
              <TextInput
                style={styles.input}
                placeholder="Phone number"
                placeholderTextColor={COLORS.sub}
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
                autoComplete="tel"
                textContentType="telephoneNumber"
                returnKeyType="next"
                accessibilityLabel="Phone number"
              />
            </View>
            {!!show("phone") && <Text style={styles.errorText}>{show("phone")}</Text>}

            <View style={styles.inputWrap}>
              <Feather name="map-pin" size={20} color={COLORS.sub} />
              <TextInput
                style={styles.input}
                placeholder="Street and house number"
                placeholderTextColor={COLORS.sub}
                value={street}
                onChangeText={setStreet}
                autoComplete="street-address"
                textContentType="streetAddressLine1"
                returnKeyType="next"
                accessibilityLabel="Street and house number"
              />
              <Text style={styles.cityTag}>{CITY}</Text>
            </View>
            {!!show("street") && <Text style={styles.errorText}>{show("street")}</Text>}

            <View style={[styles.inputWrap, styles.notesWrap]}>
              <Feather name="message-square" size={20} color={COLORS.sub} style={{ marginTop: 14 }} />
              <TextInput
                style={[styles.input, styles.notesInput]}
                placeholder="Notes for the courier (optional)"
                placeholderTextColor={COLORS.sub}
                value={notes}
                onChangeText={setNotes}
                multiline
                maxLength={200}
                accessibilityLabel="Notes for the courier"
              />
            </View>
          </View>

          {/* Payment */}
          <View style={styles.surface}>
            <Text style={styles.cardTitle}>Payment</Text>
            {PAYMENT_OPTIONS.map((opt) => {
              const selected = payment === opt.id;
              return (
                <Pressable
                  key={opt.id}
                  onPress={() => setPayment(opt.id)}
                  style={[styles.payOption, selected && styles.payOptionOn]}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: selected }}
                  accessibilityLabel={PAYMENT_LABELS[opt.id]}
                >
                  <Ionicons name={opt.icon} size={22} color={selected ? COLORS.accent : COLORS.sub} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.payLabel}>{PAYMENT_LABELS[opt.id]}</Text>
                    <Text style={styles.payHint}>{opt.hint}</Text>
                  </View>
                  <View style={[styles.radio, selected && styles.radioOn]}>{selected && <View style={styles.radioDot} />}</View>
                </Pressable>
              );
            })}
          </View>

          {/* Summary */}
          <View style={styles.surface}>
            <Text style={styles.cardTitle}>Order summary</Text>
            <Text style={styles.restaurantName}>{restaurantName}</Text>
            {lines.map((l) => (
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
              <Text style={styles.sumLabel}>Subtotal</Text>
              <Text style={styles.sumValue}>{formatPrice(cart.subtotal)}</Text>
            </View>
            <View style={styles.sumRow}>
              <Text style={styles.sumLabel}>Delivery</Text>
              <Text style={styles.sumValue}>{DELIVERY_FEE === 0 ? "Free" : formatPrice(DELIVERY_FEE)}</Text>
            </View>
            <View style={[styles.sumRow, { marginTop: 4 }]}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalLabel}>{formatPrice(total)}</Text>
            </View>
          </View>
        </ScrollView>

        <View style={styles.footer}>
          {!!submitError && <Text style={[styles.errorText, styles.submitError]}>{submitError}</Text>}
          {triedSubmit && hasErrors && !submitError && (
            <Text style={[styles.errorText, styles.submitError]}>Please fill in the highlighted details above.</Text>
          )}
          <Pressable
            onPress={onPlaceOrder}
            disabled={submitting}
            style={({ pressed }) => [styles.primaryBtn, (submitting || pressed) && { opacity: 0.9 }]}
            accessibilityRole="button"
          >
            <Text style={styles.primaryBtnText}>{submitting ? "Placing order…" : `Place order · ${formatPrice(total)}`}</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  topRow: { flexDirection: "row", alignItems: "center", columnGap: 12, marginBottom: SPACING },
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
    padding: SPACING,
    marginBottom: SPACING,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },
  cardTitle: { fontSize: 18, fontWeight: "800", color: COLORS.text },

  inputWrap: {
    marginTop: 14,
    backgroundColor: COLORS.surface2,
    borderRadius: 18,
    height: 52,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    columnGap: 10,
  },
  input: { flex: 1, minWidth: 0, fontSize: 16, color: COLORS.text },
  notesWrap: { height: 90, alignItems: "flex-start" },
  notesInput: { height: "100%", paddingTop: 14, textAlignVertical: "top" },
  cityTag: { fontSize: 14, fontWeight: "700", color: COLORS.sub },
  errorText: { color: COLORS.danger, marginTop: 6, marginLeft: 6, fontSize: 12.5 },

  payOption: {
    marginTop: 12,
    flexDirection: "row",
    alignItems: "center",
    columnGap: 12,
    padding: 14,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: COLORS.divider,
  },
  payOptionOn: { borderColor: COLORS.accent, backgroundColor: COLORS.accentSoft },
  payLabel: { fontSize: 16, fontWeight: "700", color: COLORS.text },
  payHint: { marginTop: 2, fontSize: 13, color: COLORS.sub },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: "#C8CDD6",
    alignItems: "center",
    justifyContent: "center",
  },
  radioOn: { borderColor: COLORS.accent },
  radioDot: { width: 12, height: 12, borderRadius: 6, backgroundColor: COLORS.accent },

  restaurantName: { marginTop: 8, marginBottom: 6, fontSize: 15, fontWeight: "700", color: COLORS.sub },
  sumRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 6 },
  sumItem: { flex: 1, paddingRight: 12, fontSize: 15, color: COLORS.text },
  sumLabel: { fontSize: 15, color: COLORS.sub },
  sumValue: { fontSize: 15, color: COLORS.text, fontWeight: "600" },
  totalLabel: { fontSize: 17, fontWeight: "800", color: COLORS.text },
  divider: { height: 1, backgroundColor: COLORS.divider, marginVertical: 8 },

  footer: { paddingHorizontal: SPACING, paddingTop: 8, paddingBottom: 12, backgroundColor: COLORS.bg },
  submitError: { textAlign: "center", marginLeft: 0, marginTop: 0, marginBottom: 8, fontSize: 13.5 },
  primaryBtn: {
    height: 54,
    borderRadius: 18,
    backgroundColor: COLORS.accent,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },
  primaryBtnText: { color: "#fff", fontSize: 17, fontWeight: "800", letterSpacing: 0.3 },

  empty: { flex: 1, alignItems: "center", justifyContent: "center", gap: 10, padding: 24 },
  emptyTitle: { fontSize: 18, fontWeight: "700", color: COLORS.text },
  secondaryBtn: {
    marginTop: 10,
    height: 46,
    paddingHorizontal: 20,
    borderRadius: 16,
    backgroundColor: COLORS.accentSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryBtnText: { color: COLORS.accent, fontSize: 15, fontWeight: "800" },
});
