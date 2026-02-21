/**
 * Couche données menu — charge les JSON mock.
 * Plus tard : remplacer les imports par des appels API / DB sans toucher au reste du code.
 */

import categoriesJson from "../../mock/categories.json";
import productsJson from "../../mock/products.json";
import restaurantJson from "../../mock/restaurant.json";

// ——— Types alignés schéma DB (noms de champs comme en BDD) ———

export type ScheduleDay = { day: string; hours: string | null };

export type RestaurantTheme = { accentColor?: string; accentColorHover?: string };

export type RestaurantRow = {
  id: string;
  name: string;
  slug: string;
  logo?: string;
  theme?: RestaurantTheme;
  phone: string;
  whatsappNumber: string;
  address: string;
  hours: string;
  schedule?: ScheduleDay[];
  isOpen: boolean;
  responseTimeMinutes: number;
  createdAt: string;
  updatedAt: string;
};

export type CategoryRow = {
  id: string;
  restaurantId: string;
  label: string;
  image?: string;
  sortOrder: number;
};

export type ProductRow = {
  id: string;
  categoryId: string;
  restaurantId: string;
  name: string;
  description: string;
  price: number;
  isUnavailable: boolean;
  isFeatured: boolean;
  isPromoted: boolean;
  isPopular?: boolean;
  promotionPrice: number | null;
  images: string[];
  ingredients: string[];
  allergens?: string[];
  sortOrder: number;
};

// ——— Type utilisé par l'UI ———

export type Product = {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  price: number;
  unavailable?: boolean;
  featured?: boolean;
  promoted?: boolean;
  popular?: boolean;
  promotionPrice?: number;
  images?: string[];
  ingredients?: string[];
  allergens?: string[];
};

function productRowToProduct(row: ProductRow): Product {
  return {
    id: row.id,
    categoryId: row.categoryId,
    name: row.name,
    description: row.description,
    price: row.price,
    unavailable: row.isUnavailable,
    featured: row.isFeatured,
    promoted: row.isPromoted,
    popular: row.isPopular,
    promotionPrice: row.promotionPrice ?? undefined,
    images: row.images?.length ? row.images : undefined,
    ingredients: row.ingredients?.length ? row.ingredients : undefined,
    allergens: row.allergens?.length ? row.allergens : undefined,
  };
}

// ——— Données exposées (triées, prêtes pour l'affichage) ———

export const restaurant: RestaurantRow = restaurantJson as RestaurantRow;

export const categories: CategoryRow[] = [...(categoriesJson as CategoryRow[])].sort(
  (a, b) => a.sortOrder - b.sortOrder
);

const categoryOrderMap = Object.fromEntries(categories.map((c, i) => [c.id, i]));
const productsSorted = [...(productsJson as ProductRow[])].sort(
  (a, b) =>
    (categoryOrderMap[a.categoryId] ?? 0) - (categoryOrderMap[b.categoryId] ?? 0) ||
    a.sortOrder - b.sortOrder
);

export const products: Product[] = productsSorted.map(productRowToProduct);

/** Charge les données menu (async pour afficher skeleton / erreur). En prod, remplacer par un appel API. */
export async function getMenuData(): Promise<{
  restaurant: RestaurantRow;
  categories: { id: string; label: string }[];
  products: Product[];
}> {
  await new Promise((r) => setTimeout(r, 200));
  if (typeof window !== "undefined" && window.location.search.includes("error=1")) {
    throw new Error("Menu indisponible");
  }
  return {
    restaurant,
    categories: categories.map((c) => ({ id: c.id, label: c.label, image: c.image })),
    products,
  };
}

/** Contact de secours pour la vue erreur (même numéro que le mock). */
export const fallbackContact = { whatsappNumber: restaurant.whatsappNumber };
