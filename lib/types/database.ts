export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      public_profile: {
        Row: {
          id: string
          email: string | null
          email_confirmed_at: string | null
          created_at: string
        }
        Insert: {
          id: string
          email?: string | null
          email_confirmed_at?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          email?: string | null
          email_confirmed_at?: string | null
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "public_profile_id_fkey"
            columns: ["id"]
            isOneToOne: true
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      organizations: {
        Row: {
          id: string
          owner_id: string
          name: string
          time_zone: string
          created_at: string
        }
        Insert: {
          id?: string
          owner_id: string
          name: string
          time_zone?: string
          created_at?: string
        }
        Update: {
          id?: string
          owner_id?: string
          name?: string
          time_zone?: string
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "organizations_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "public_profile"
            referencedColumns: ["id"]
          },
        ]
      }
      businesses: {
        Row: {
          id: string
          organization_id: string
          type: Database["public"]["Enums"]["business_type"]
          name: string
          slug: string
          logo: string | null
          phone: string | null
          whatsapp_number: string | null
          address: string | null
          hours_summary: string | null
          is_open: boolean
          response_time_minutes: number
          theme_accent_color: string | null
          theme_accent_color_hover: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          organization_id: string
          type?: Database["public"]["Enums"]["business_type"]
          name: string
          slug: string
          logo?: string | null
          phone?: string | null
          whatsapp_number?: string | null
          address?: string | null
          hours_summary?: string | null
          is_open?: boolean
          response_time_minutes?: number
          theme_accent_color?: string | null
          theme_accent_color_hover?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          organization_id?: string
          type?: Database["public"]["Enums"]["business_type"]
          name?: string
          slug?: string
          logo?: string | null
          phone?: string | null
          whatsapp_number?: string | null
          address?: string | null
          hours_summary?: string | null
          is_open?: boolean
          response_time_minutes?: number
          theme_accent_color?: string | null
          theme_accent_color_hover?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "businesses_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      business_schedules: {
        Row: {
          id: string
          business_id: string
          day_of_week: string
          hours: string | null
          sort_order: number
        }
        Insert: {
          id?: string
          business_id: string
          day_of_week: string
          hours?: string | null
          sort_order?: number
        }
        Update: {
          id?: string
          business_id?: string
          day_of_week?: string
          hours?: string | null
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "business_schedules_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      categories: {
        Row: {
          id: string
          business_id: string
          label: string
          image: string | null
          sort_order: number
          created_at: string
        }
        Insert: {
          id?: string
          business_id: string
          label: string
          image?: string | null
          sort_order?: number
          created_at?: string
        }
        Update: {
          id?: string
          business_id?: string
          label?: string
          image?: string | null
          sort_order?: number
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "categories_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          id: string
          category_id: string
          business_id: string
          name: string
          description: string | null
          price: number
          is_unavailable: boolean
          is_featured: boolean
          is_promoted: boolean
          is_popular: boolean
          promotion_price: number | null
          images: string[]
          ingredients: string[]
          allergens: string[]
          sort_order: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          category_id: string
          business_id: string
          name: string
          description?: string | null
          price?: number
          is_unavailable?: boolean
          is_featured?: boolean
          is_promoted?: boolean
          is_popular?: boolean
          promotion_price?: number | null
          images?: string[]
          ingredients?: string[]
          allergens?: string[]
          sort_order?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          category_id?: string
          business_id?: string
          name?: string
          description?: string | null
          price?: number
          is_unavailable?: boolean
          is_featured?: boolean
          is_promoted?: boolean
          is_popular?: boolean
          promotion_price?: number | null
          images?: string[]
          ingredients?: string[]
          allergens?: string[]
          sort_order?: number
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: {
      business_type: "restaurant" | "shop" | "service" | "other"
    }
    CompositeTypes: Record<string, never>
  }
}
