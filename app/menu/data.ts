/**
 * Couche données menu — Supabase uniquement.
 * Réexporte les types pour que page.tsx conserve ses imports actuels.
 */

export type {
  ScheduleDay,
  RestaurantTheme,
  RestaurantRow,
  CategoryRow,
  ProductRow,
  Product,
} from "@/lib/types/menu";

import { fetchMenuData } from "@/lib/api/menu";

const DEFAULT_SLUG = "la-trattoria-dei-sapori";

/** Valeurs par défaut pour la page d'accueil (affichage du lien vers le menu). */
export const restaurant = {
  name: "La Trattoria dei Sapori",
  logo: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=200",
  theme: { accentColor: "#a16207", accentColorHover: "#854d0e" } as const,
};

export async function getMenuData(slug?: string) {
  return fetchMenuData(slug || DEFAULT_SLUG);
}

export const fallbackContact = { whatsappNumber: "262692828074" };
