// constants/restaurants.ts
import type { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import type { ComponentProps } from "react";

export type CategoryId = "burger" | "grill" | "falafel" | "wings" | "hotdog";

export type Category = {
  id: CategoryId;
  label: string;
  icon:
    | { set: "ion"; name: ComponentProps<typeof Ionicons>["name"] }
    | { set: "mci"; name: ComponentProps<typeof MaterialCommunityIcons>["name"] };
};

// Original Home categories (same order and icons), followed by additions.
export const CATEGORIES: Category[] = [
  { id: "hotdog", label: "Hot Dog", icon: { set: "ion", name: "fast-food-outline" } },
  { id: "burger", label: "Burger", icon: { set: "ion", name: "pizza-outline" } },
  { id: "wings", label: "Wings", icon: { set: "mci", name: "food-drumstick" } },
  { id: "grill", label: "Grill", icon: { set: "ion", name: "flame-outline" } },
  { id: "falafel", label: "Falafel", icon: { set: "mci", name: "food-variant" } },
];

export type Restaurant = {
  id: string;
  name: string;
  description: string;
  /** Restaurant's own website. Only https URLs from this list are ever opened in the app. */
  url: string;
  /** Optional logo/cover image. A placeholder with the restaurant's initial is shown when missing or broken. */
  image?: string;
  isOpen: boolean;
  categories: CategoryId[];
  /** Average customer rating 1–5. Leave undefined for a new restaurant with no reviews yet. */
  rating?: number;
  /** Number of reviews behind `rating`. */
  ratingCount?: number;
  /** Typical delivery time in minutes. */
  etaMinutes: number;
  /** Delivery fee in agorot (0 = free delivery). */
  deliveryFee: number;
};

// TODO: replace the placeholder entries (example.com URLs, guessed categories, and the
// rating / ratingCount / etaMinutes / deliveryFee numbers) with each restaurant's real data.
export const restaurants: Restaurant[] = [
  {
    id: "1",
    name: "hungry Restaurant",
    description: "smoked meat",
    url: "https://hungryresturant.netlify.app/",
    image: "https://hungryresturant.netlify.app/photos/logo1.jpg",
    isOpen: true,
    categories: ["burger", "grill"],
    rating: 4.7,
    ratingCount: 128,
    etaMinutes: 20,
    deliveryFee: 0,
  },
  {
    id: "2",
    name: "Falafel King Yarka a7lef",
    description: "Crispy falafel, fresh pita",
    url: "https://example.com/falafel-king",
    isOpen: false,
    categories: ["falafel"],
    rating: 4.5,
    ratingCount: 86,
    etaMinutes: 15,
    deliveryFee: 500,
  },
  {
    id: "3",
    name: "Grill House Yarka",
    description: "Juicy kebabs and shawarma",
    url: "https://example.com/grill-house",
    isOpen: true,
    categories: ["grill"],
    rating: 4.8,
    ratingCount: 214,
    etaMinutes: 30,
    deliveryFee: 1000,
  },
];

export function getRestaurant(id: string | undefined): Restaurant | undefined {
  if (!id) return undefined;
  return restaurants.find((r) => r.id === id);
}

/** "4.7", or "New" when there are no reviews yet. */
export function formatRating(r: Pick<Restaurant, "rating">): string {
  return r.rating == null ? "New" : r.rating.toFixed(1);
}

/** "20 min" */
export function formatEta(r: Pick<Restaurant, "etaMinutes">): string {
  return `${r.etaMinutes} min`;
}

/** Delivery fee in agorot for a restaurant (0 if unknown). */
export function getDeliveryFee(restaurantId: string | null | undefined): number {
  return getRestaurant(restaurantId ?? undefined)?.deliveryFee ?? 0;
}
