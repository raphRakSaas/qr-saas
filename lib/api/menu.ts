import { createClient } from "@/lib/supabase/client";
import type { RestaurantRow, Product } from "@/lib/types/menu";

/**
 * Récupère toutes les données nécessaires à l'affichage d'un menu
 * (business + horaires + catégories + produits) à partir du slug.
 */
export async function fetchMenuData(slug: string): Promise<{
  restaurant: RestaurantRow;
  categories: { id: string; label: string; image?: string }[];
  products: Product[];
}> {
  const supabase = createClient();

  const { data: business, error: bizError } = await supabase
    .from("businesses")
    .select("*")
    .eq("slug", slug)
    .single();

  if (bizError || !business) throw new Error("Menu indisponible");

  const [schedulesRes, categoriesRes, productsRes] = await Promise.all([
    supabase
      .from("business_schedules")
      .select("*")
      .eq("business_id", business.id)
      .order("sort_order"),
    supabase
      .from("categories")
      .select("*")
      .eq("business_id", business.id)
      .order("sort_order"),
    supabase
      .from("products")
      .select("*")
      .eq("business_id", business.id)
      .order("sort_order"),
  ]);

  const schedules = schedulesRes.data ?? [];
  const categories = categoriesRes.data ?? [];
  const rawProducts = productsRes.data ?? [];

  const categoryOrderMap = Object.fromEntries(
    categories.map((c, i) => [c.id, i]),
  );
  const sortedProducts = [...rawProducts].sort(
    (a, b) =>
      (categoryOrderMap[a.category_id] ?? 0) -
        (categoryOrderMap[b.category_id] ?? 0) ||
      a.sort_order - b.sort_order,
  );

  const restaurant: RestaurantRow = {
    id: business.id,
    name: business.name,
    slug: business.slug,
    logo: business.logo ?? undefined,
    theme: business.theme_accent_color
      ? {
          accentColor: business.theme_accent_color,
          accentColorHover: business.theme_accent_color_hover ?? undefined,
        }
      : undefined,
    phone: business.phone ?? "",
    whatsappNumber: business.whatsapp_number ?? "",
    address: business.address ?? "",
    hours: business.hours_summary ?? "",
    schedule: schedules.map((s) => ({
      day: s.day_of_week,
      hours: s.hours,
    })),
    isOpen: business.is_open,
    responseTimeMinutes: business.response_time_minutes,
    createdAt: business.created_at,
    updatedAt: business.updated_at,
  };

  const mappedCategories = categories.map((c) => ({
    id: c.id,
    label: c.label,
    image: c.image ?? undefined,
  }));

  const mappedProducts: Product[] = sortedProducts.map((p) => ({
    id: p.id,
    categoryId: p.category_id,
    name: p.name,
    description: p.description ?? "",
    price: Number(p.price),
    unavailable: p.is_unavailable,
    featured: p.is_featured,
    promoted: p.is_promoted,
    popular: p.is_popular,
    promotionPrice:
      p.promotion_price != null ? Number(p.promotion_price) : undefined,
    images: p.images?.length ? p.images : undefined,
    ingredients: p.ingredients?.length ? p.ingredients : undefined,
    allergens: p.allergens?.length ? p.allergens : undefined,
  }));

  return { restaurant, categories: mappedCategories, products: mappedProducts };
}
