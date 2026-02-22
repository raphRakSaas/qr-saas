/** Types UI du menu — camelCase, prêts pour les composants React. */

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
