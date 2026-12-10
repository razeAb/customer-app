// lib/cart.tsx
// App-wide cart. One restaurant per cart: adding an item from another restaurant
// asks the user before replacing the current cart.
import React, { createContext, useCallback, useContext, useMemo, useReducer } from "react";
import type { MenuItem } from "../constants/menus";
import { getDeliveryFee, type Restaurant } from "../constants/restaurants";
import { confirm } from "./confirm";

export type CartLine = {
  itemId: string;
  name: string;
  price: number; // agorot, per unit
  quantity: number;
};

export type CartState = {
  restaurantId: string | null;
  restaurantName: string | null;
  lines: CartLine[];
};

export type CartAction =
  | { type: "add"; restaurant: Pick<Restaurant, "id" | "name">; item: Pick<MenuItem, "id" | "name" | "price"> }
  | { type: "setQuantity"; itemId: string; quantity: number }
  | { type: "clear" };

export const EMPTY_CART: CartState = { restaurantId: null, restaurantName: null, lines: [] };

export function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case "add": {
      // Adding from a different restaurant starts a new cart (the UI confirms first).
      const base = state.restaurantId === action.restaurant.id ? state : EMPTY_CART;
      const existing = base.lines.find((l) => l.itemId === action.item.id);
      const lines = existing
        ? base.lines.map((l) => (l.itemId === action.item.id ? { ...l, quantity: l.quantity + 1 } : l))
        : [...base.lines, { itemId: action.item.id, name: action.item.name, price: action.item.price, quantity: 1 }];
      return { restaurantId: action.restaurant.id, restaurantName: action.restaurant.name, lines };
    }
    case "setQuantity": {
      const lines =
        action.quantity <= 0
          ? state.lines.filter((l) => l.itemId !== action.itemId)
          : state.lines.map((l) => (l.itemId === action.itemId ? { ...l, quantity: action.quantity } : l));
      return lines.length === 0 ? EMPTY_CART : { ...state, lines };
    }
    case "clear":
      return EMPTY_CART;
  }
}

type CartContextValue = {
  state: CartState;
  itemCount: number;
  subtotal: number; // agorot
  deliveryFee: number; // agorot, from the cart's restaurant (0 when empty)
  total: number; // agorot, subtotal + deliveryFee
  quantityOf: (itemId: string) => number;
  /** Adds one of `item`. Returns false if the user declined replacing another restaurant's cart. */
  addItem: (restaurant: Pick<Restaurant, "id" | "name">, item: Pick<MenuItem, "id" | "name" | "price">) => Promise<boolean>;
  setQuantity: (itemId: string, quantity: number) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, EMPTY_CART);

  const addItem = useCallback<CartContextValue["addItem"]>(
    async (restaurant, item) => {
      if (state.restaurantId && state.restaurantId !== restaurant.id && state.lines.length > 0) {
        const ok = await confirm(
          "Start a new cart?",
          `Your cart has items from ${state.restaurantName}. Adding this will clear them.`,
          "Start new cart",
        );
        if (!ok) return false;
      }
      dispatch({ type: "add", restaurant, item });
      return true;
    },
    [state.restaurantId, state.restaurantName, state.lines.length],
  );

  const value = useMemo<CartContextValue>(() => {
    const itemCount = state.lines.reduce((n, l) => n + l.quantity, 0);
    const subtotal = state.lines.reduce((sum, l) => sum + l.price * l.quantity, 0);
    const deliveryFee = state.lines.length > 0 ? getDeliveryFee(state.restaurantId) : 0;
    return {
      state,
      itemCount,
      subtotal,
      deliveryFee,
      total: subtotal + deliveryFee,
      quantityOf: (itemId) => state.lines.find((l) => l.itemId === itemId)?.quantity ?? 0,
      addItem,
      setQuantity: (itemId, quantity) => dispatch({ type: "setQuantity", itemId, quantity }),
      clear: () => dispatch({ type: "clear" }),
    };
  }, [state, addItem]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
