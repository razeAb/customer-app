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
