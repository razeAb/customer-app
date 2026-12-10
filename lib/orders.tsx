// lib/orders.tsx
// Orders placed from checkout. There is no backend yet, so orders live in memory
// (lost when the app restarts). `placeOrder` is the single place to swap in the API call.
import React, { createContext, useCallback, useContext, useMemo, useState } from "react";
import type { CartLine } from "./cart";

export type PaymentMethod = "cash" | "card_on_delivery";

export const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  cash: "Cash on delivery",
  card_on_delivery: "Card on delivery",
};

export type DeliveryDetails = {
  name: string;
  phone: string;
  street: string;
  city: string;
  notes: string;
};

export type OrderStatus = "received" | "preparing" | "on_the_way" | "delivered";

export const STATUS_LABELS: Record<OrderStatus, string> = {
  received: "Order received",
  preparing: "Preparing",
  on_the_way: "On the way",
  delivered: "Delivered",
};

export type Order = {
  id: string;
  restaurantId: string;
  restaurantName: string;
  lines: CartLine[];
  subtotal: number; // agorot
  deliveryFee: number; // agorot
  total: number; // agorot
  delivery: DeliveryDetails;
  payment: PaymentMethod;
  status: OrderStatus;
  createdAt: number; // epoch ms
};

export type NewOrder = Omit<Order, "id" | "status" | "createdAt">;

type OrdersContextValue = {
  orders: Order[]; // newest first
  getOrder: (id: string) => Order | undefined;
  placeOrder: (order: NewOrder) => Promise<Order>;
};

const OrdersContext = createContext<OrdersContextValue | null>(null);

function newOrderId(): string {
  // Short, human-friendly order number, e.g. "482913".
  return String(Date.now()).slice(-6);
}

export function OrdersProvider({ children }: { children: React.ReactNode }) {
  const [orders, setOrders] = useState<Order[]>([]);

  const placeOrder = useCallback(async (input: NewOrder) => {
    // TODO: send the order to the backend (e.g. axios.post("/orders", input)) and use its response.
    await new Promise((r) => setTimeout(r, 700));
    const order: Order = { ...input, id: newOrderId(), status: "received", createdAt: Date.now() };
    setOrders((prev) => [order, ...prev]);
    return order;
  }, []);

  const value = useMemo<OrdersContextValue>(
    () => ({ orders, getOrder: (id) => orders.find((o) => o.id === id), placeOrder }),
    [orders, placeOrder],
  );

  return <OrdersContext.Provider value={value}>{children}</OrdersContext.Provider>;
}

export function useOrders(): OrdersContextValue {
  const ctx = useContext(OrdersContext);
  if (!ctx) throw new Error("useOrders must be used inside <OrdersProvider>");
  return ctx;
}

/** "12 Dec, 18:05" */
export function formatOrderTime(ms: number): string {
  const d = new Date(ms);
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getDate()} ${months[d.getMonth()]}, ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
