/**
 * Couche données menu — charge les JSON mock.
 * Plus tard : remplacer les imports par des appels API / DB sans toucher au reste du code.
 */

import categoriesJson from "../../mock/categories.json";
import productsJson from "../../mock/products.json";
import restaurantJson from "../../mock/restaurant.json";

// ——— Types alignés schéma DB (noms de champs comme en BDD) ———

export type RestaurantRow = {
  id: string;
  name: string;
  slug: string;
  phone: string;
  whatsappNumber: string;
  address: string;
  hours: string;
  isOpen: boolean;
  responseTimeMinutes: number;
  createdAt: string;
  updatedAt: string;
};

export type CategoryRow = {
  id: string;
  restaurantId: string;
  label: string;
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
  promotionPrice: number | null;
  images: string[];
  ingredients: string[];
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
  promotionPrice?: number;
  images?: string[];
  ingredients?: string[];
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
    promotionPrice: row.promotionPrice ?? undefined,
    images: row.images?.length ? row.images : undefined,
    ingredients: row.ingredients?.length ? row.ingredients : undefined,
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
