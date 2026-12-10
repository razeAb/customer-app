// lib/filterRestaurants.ts
import { CATEGORIES, type CategoryId, type Restaurant } from "../constants/restaurants";

export type CategoryFilter = CategoryId | "all";

const normalize = (s: string) => s.toLocaleLowerCase().normalize("NFKD").replace(/\p{M}/gu, "").trim();

/**
 * Filters restaurants by category and by a free-text query.
 * The query matches (case/accent-insensitive) the name, description or a category label,
 * and every word of the query must match somewhere.
 */
export function filterRestaurants(list: Restaurant[], query: string, category: CategoryFilter): Restaurant[] {
  const words = normalize(query).split(/\s+/).filter(Boolean);

  return list.filter((r) => {
    if (category !== "all" && !r.categories.includes(category)) return false;
    if (words.length === 0) return true;

    const labels = r.categories.map((c) => CATEGORIES.find((x) => x.id === c)?.label ?? c);
    const haystack = normalize([r.name, r.description, ...labels].join(" "));
    return words.every((w) => haystack.includes(w));
  });
}

export type SortOption = "recommended" | "rating" | "fastest" | "fee";

export const SORT_LABELS: Record<SortOption, string> = {
  recommended: "Recommended",
  rating: "Top rated",
  fastest: "Fastest",
  fee: "Lowest fee",
};

/**
 * Returns a sorted copy. Open restaurants always come before closed ones;
 * "recommended" then ranks by rating weighted toward restaurants with more reviews.
 */
export function sortRestaurants(list: Restaurant[], sort: SortOption): Restaurant[] {
  const rating = (r: Restaurant) => r.rating ?? 0;
  // Pull low-review ratings toward an average of 4.0 so 5.0 from 2 reviews doesn't beat 4.8 from 200.
  const score = (r: Restaurant) => {
    const n = r.ratingCount ?? 0;
    return (rating(r) * n + 4.0 * 20) / (n + 20);
  };
  const by: Record<SortOption, (a: Restaurant, b: Restaurant) => number> = {
    recommended: (a, b) => score(b) - score(a),
    rating: (a, b) => rating(b) - rating(a) || (b.ratingCount ?? 0) - (a.ratingCount ?? 0),
    fastest: (a, b) => a.etaMinutes - b.etaMinutes,
    fee: (a, b) => a.deliveryFee - b.deliveryFee,
  };
  return [...list].sort((a, b) => Number(b.isOpen) - Number(a.isOpen) || by[sort](a, b) || a.name.localeCompare(b.name));
}
