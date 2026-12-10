// constants/menus.ts
// Menus per restaurant. Prices are in agorot (1 ₪ = 100 agorot) so totals never hit
// floating-point rounding errors.
//
// TODO: these are placeholder menus — replace with each restaurant's real items/prices,
// or load them from the backend once it exists.

export type MenuItem = {
  id: string; // unique across ALL restaurants (prefix with the restaurant id)
  name: string;
  description?: string;
  price: number; // agorot
  popular?: boolean;
};

export type MenuSection = {
  title: string;
  items: MenuItem[];
};

export const menus: Record<string, MenuSection[]> = {
  "1": [
    {
      title: "Burgers",
      items: [
        { id: "1-classic", name: "Classic Burger", description: "200g beef, lettuce, tomato, pickles", price: 5400, popular: true },
        { id: "1-smoked", name: "Smoked Brisket Burger", description: "Beef patty topped with smoked brisket", price: 6800, popular: true },
        { id: "1-chicken", name: "Crispy Chicken Burger", description: "Fried chicken breast, slaw, spicy mayo", price: 5200 },
      ],
    },
    {
      title: "Smoked Meat",
      items: [
        { id: "1-brisket", name: "Brisket Plate", description: "250g brisket, pickles, bread", price: 8900 },
        { id: "1-ribs", name: "Beef Ribs", description: "Slow-smoked, served with BBQ sauce", price: 9800 },
      ],
    },
    {
      title: "Sides & Drinks",
      items: [
        { id: "1-fries", name: "Fries", price: 1800 },
        { id: "1-onion", name: "Onion Rings", price: 2200 },
        { id: "1-cola", name: "Cola", description: "330ml can", price: 900 },
      ],
    },
  ],
  "2": [
    {
      title: "Falafel",
      items: [
        { id: "2-pita", name: "Falafel in Pita", description: "Hummus, tahini, salad, pickles", price: 2000, popular: true },
        { id: "2-laffa", name: "Falafel in Laffa", description: "Big laffa, double falafel", price: 2800 },
        { id: "2-plate", name: "Falafel Plate", description: "Falafel, hummus, salad, fries", price: 4200 },
      ],
    },
    {
      title: "Sides & Drinks",
      items: [
        { id: "2-fries", name: "Fries", price: 1500 },
        { id: "2-lemonade", name: "Lemonade", price: 1000 },
      ],
    },
  ],
  "3": [
    {
      title: "Grill",
      items: [
        { id: "3-kebab", name: "Kebab Skewers", description: "3 skewers, salad, tahini, pita", price: 6200, popular: true },
        { id: "3-shishlik", name: "Chicken Shishlik", description: "Marinated chicken skewers", price: 5800 },
        { id: "3-mixed", name: "Mixed Grill for Two", description: "Kebab, shishlik, wings, salads", price: 16900 },
      ],
    },
    {
      title: "Shawarma",
      items: [
        { id: "3-shawarma-pita", name: "Shawarma in Pita", price: 3400, popular: true },
        { id: "3-shawarma-laffa", name: "Shawarma in Laffa", price: 4200 },
        { id: "3-shawarma-plate", name: "Shawarma Plate", description: "With rice or fries and salads", price: 5900 },
      ],
    },
    {
      title: "Drinks",
      items: [
        { id: "3-cola", name: "Cola", description: "330ml can", price: 900 },
        { id: "3-water", name: "Water", price: 700 },
      ],
    },
  ],
};

export function getMenu(restaurantId: string): MenuSection[] {
  return menus[restaurantId] ?? [];
}
