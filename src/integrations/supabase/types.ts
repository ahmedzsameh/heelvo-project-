export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      blog_posts: {
        Row: {
          author_id: string
          author_type: string
          category: string
          content: string
          created_at: string | null
          excerpt: string | null
          featured_image_url: string | null
          id: string
          published_at: string | null
          slug: string
          status: string
          tags: string[] | null
          title: string
          updated_at: string | null
          view_count: number | null
        }
        Insert: {
          author_id: string
          author_type: string
          category: string
          content: string
          created_at?: string | null
          excerpt?: string | null
          featured_image_url?: string | null
          id?: string
          published_at?: string | null
          slug: string
          status?: string
          tags?: string[] | null
          title: string
          updated_at?: string | null
          view_count?: number | null
        }
        Update: {
          author_id?: string
          author_type?: string
          category?: string
          content?: string
          created_at?: string | null
          excerpt?: string | null
          featured_image_url?: string | null
          id?: string
          published_at?: string | null
          slug?: string
          status?: string
          tags?: string[] | null
          title?: string
          updated_at?: string | null
          view_count?: number | null
        }
        Relationships: []
      }
      client_profiles: {
        Row: {
          additional_info: string | null
          city: string | null
          created_at: string | null
          date_of_birth: string | null
          full_name: string
          how_heard_about: string | null
          id: string
          is_active: boolean
          phone_number: string | null
          updated_at: string | null
          user_id: string
          wellness_interests: string[] | null
        }
        Insert: {
          additional_info?: string | null
          city?: string | null
          created_at?: string | null
          date_of_birth?: string | null
          full_name: string
          how_heard_about?: string | null
          id?: string
          is_active?: boolean
          phone_number?: string | null
          updated_at?: string | null
          user_id: string
          wellness_interests?: string[] | null
        }
        Update: {
          additional_info?: string | null
          city?: string | null
          created_at?: string | null
          date_of_birth?: string | null
          full_name?: string
          how_heard_about?: string | null
          id?: string
          is_active?: boolean
          phone_number?: string | null
          updated_at?: string | null
          user_id?: string
          wellness_interests?: string[] | null
        }
        Relationships: []
      }
      coupon_redemptions: {
        Row: {
          client_email: string | null
          coupon_id: string
          id: string
          redeemed_at: string | null
          user_id: string
        }
        Insert: {
          client_email?: string | null
          coupon_id: string
          id?: string
          redeemed_at?: string | null
          user_id: string
        }
        Update: {
          client_email?: string | null
          coupon_id?: string
          id?: string
          redeemed_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "coupon_redemptions_coupon_id_fkey"
            columns: ["coupon_id"]
            isOneToOne: false
            referencedRelation: "coupons"
            referencedColumns: ["id"]
          },
        ]
      }
      coupons: {
        Row: {
          code: string
          cover_image_url: string | null
          created_at: string | null
          description: string | null
          description_arabic: string | null
          discount_type: string
          discount_value: number
          id: string
          is_active: boolean | null
          minimum_purchase: number | null
          quantity: number
          title: string
          title_arabic: string | null
          updated_at: string | null
          used_count: number | null
          valid_from: string
          valid_until: string
          vendor_id: string
        }
        Insert: {
          code: string
          cover_image_url?: string | null
          created_at?: string | null
          description?: string | null
          description_arabic?: string | null
          discount_type: string
          discount_value: number
          id?: string
          is_active?: boolean | null
          minimum_purchase?: number | null
          quantity: number
          title: string
          title_arabic?: string | null
          updated_at?: string | null
          used_count?: number | null
          valid_from: string
          valid_until: string
          vendor_id: string
        }
        Update: {
          code?: string
          cover_image_url?: string | null
          created_at?: string | null
          description?: string | null
          description_arabic?: string | null
          discount_type?: string
          discount_value?: number
          id?: string
          is_active?: boolean | null
          minimum_purchase?: number | null
          quantity?: number
          title?: string
          title_arabic?: string | null
          updated_at?: string | null
          used_count?: number | null
          valid_from?: string
          valid_until?: string
          vendor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "coupons_vendor_id_fkey"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "vendor_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      email_logs: {
        Row: {
          created_at: string
          delivered_at: string | null
          email_type: string
          error_message: string | null
          function_name: string
          id: string
          metadata: Json | null
          recipient_email: string
          resend_email_id: string | null
          sent_at: string
          sent_by_user_id: string | null
          status: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          delivered_at?: string | null
          email_type: string
          error_message?: string | null
          function_name: string
          id?: string
          metadata?: Json | null
          recipient_email: string
          resend_email_id?: string | null
          sent_at?: string
          sent_by_user_id?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          delivered_at?: string | null
          email_type?: string
          error_message?: string | null
          function_name?: string
          id?: string
          metadata?: Json | null
          recipient_email?: string
          resend_email_id?: string | null
          sent_at?: string
          sent_by_user_id?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      event_registrations: {
        Row: {
          event_id: string
          id: string
          registration_date: string | null
          status: string | null
          user_id: string
        }
        Insert: {
          event_id: string
          id?: string
          registration_date?: string | null
          status?: string | null
          user_id: string
        }
        Update: {
          event_id?: string
          id?: string
          registration_date?: string | null
          status?: string | null
          user_id?: string
        }
        Relationships: []
      }
      favorite_articles: {
        Row: {
          article_id: string
          article_type: string
          created_at: string | null
          id: string
          user_id: string
        }
        Insert: {
          article_id: string
          article_type: string
          created_at?: string | null
          id?: string
          user_id: string
        }
        Update: {
          article_id?: string
          article_type?: string
          created_at?: string | null
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      favorite_events: {
        Row: {
          created_at: string | null
          event_id: string
          id: string
          user_id: string
        }
        Insert: {
          created_at?: string | null
          event_id: string
          id?: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          event_id?: string
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      invitations: {
        Row: {
          accepted_at: string | null
          created_at: string | null
          email: string
          expires_at: string
          id: string
          invited_by: string
          profile_data: Json | null
          role: Database["public"]["Enums"]["app_role"]
          status: string
          token: string
        }
        Insert: {
          accepted_at?: string | null
          created_at?: string | null
          email: string
          expires_at: string
          id?: string
          invited_by: string
          profile_data?: Json | null
          role: Database["public"]["Enums"]["app_role"]
          status?: string
          token: string
        }
        Update: {
          accepted_at?: string | null
          created_at?: string | null
          email?: string
          expires_at?: string
          id?: string
          invited_by?: string
          profile_data?: Json | null
          role?: Database["public"]["Enums"]["app_role"]
          status?: string
          token?: string
        }
        Relationships: []
      }
      offers: {
        Row: {
          applicable_service: string | null
          brochure_url: string | null
          created_at: string | null
          description: string | null
          description_arabic: string | null
          discount_amount: number | null
          discount_percentage: number | null
          id: string
          image_url: string | null
          is_active: boolean | null
          is_premium: boolean | null
          offer_type: string
          title: string
          title_arabic: string | null
          updated_at: string | null
          valid_from: string
          valid_until: string
          vendor_id: string
        }
        Insert: {
          applicable_service?: string | null
          brochure_url?: string | null
          created_at?: string | null
          description?: string | null
          description_arabic?: string | null
          discount_amount?: number | null
          discount_percentage?: number | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          is_premium?: boolean | null
          offer_type: string
          title: string
          title_arabic?: string | null
          updated_at?: string | null
          valid_from: string
          valid_until: string
          vendor_id: string
        }
        Update: {
          applicable_service?: string | null
          brochure_url?: string | null
          created_at?: string | null
          description?: string | null
          description_arabic?: string | null
          discount_amount?: number | null
          discount_percentage?: number | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          is_premium?: boolean | null
          offer_type?: string
          title?: string
          title_arabic?: string | null
          updated_at?: string | null
          valid_from?: string
          valid_until?: string
          vendor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "offers_vendor_id_fkey"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "vendor_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string | null
          display_name: string | null
          id: string
          updated_at: string | null
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string | null
          display_name?: string | null
          id: string
          updated_at?: string | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string | null
          display_name?: string | null
          id?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      vendor_events: {
        Row: {
          additional_images: string[] | null
          booking_url: string | null
          brochure_url: string | null
          category: string
          created_at: string | null
          description: string | null
          end_time: string | null
          event_date: string
          id: string
          image_url: string | null
          is_recurring: boolean | null
          location_address: string | null
          location_arabic: string | null
          location_lat: number | null
          location_lng: number | null
          location_name: string
          max_attendees: number | null
          price: number | null
          requirements: string | null
          start_time: string
          title: string
          updated_at: string | null
          vendor_id: string
        }
        Insert: {
          additional_images?: string[] | null
          booking_url?: string | null
          brochure_url?: string | null
          category: string
          created_at?: string | null
          description?: string | null
          end_time?: string | null
          event_date: string
          id?: string
          image_url?: string | null
          is_recurring?: boolean | null
          location_address?: string | null
          location_arabic?: string | null
          location_lat?: number | null
          location_lng?: number | null
          location_name: string
          max_attendees?: number | null
          price?: number | null
          requirements?: string | null
          start_time: string
          title: string
          updated_at?: string | null
          vendor_id: string
        }
        Update: {
          additional_images?: string[] | null
          booking_url?: string | null
          brochure_url?: string | null
          category?: string
          created_at?: string | null
          description?: string | null
          end_time?: string | null
          event_date?: string
          id?: string
          image_url?: string | null
          is_recurring?: boolean | null
          location_address?: string | null
          location_arabic?: string | null
          location_lat?: number | null
          location_lng?: number | null
          location_name?: string
          max_attendees?: number | null
          price?: number | null
          requirements?: string | null
          start_time?: string
          title?: string
          updated_at?: string | null
          vendor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "vendor_events_vendor_id_fkey"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "vendor_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      vendor_profiles: {
        Row: {
          approval_status: string
          approved_at: string | null
          approved_by: string | null
          business_address: string
          business_category: string
          business_description: string | null
          business_name: string
          city: string
          contact_email: string
          contact_person_name: string
          contact_phone: string
          created_at: string | null
          id: string
          is_active: boolean
          is_premium: boolean | null
          latitude: number | null
          longitude: number | null
          registration_number: string
          slug: string | null
          updated_at: string | null
          user_id: string
          website: string | null
        }
        Insert: {
          approval_status?: string
          approved_at?: string | null
          approved_by?: string | null
          business_address: string
          business_category: string
          business_description?: string | null
          business_name: string
          city: string
          contact_email: string
          contact_person_name: string
          contact_phone: string
          created_at?: string | null
          id?: string
          is_active?: boolean
          is_premium?: boolean | null
          latitude?: number | null
          longitude?: number | null
          registration_number: string
          slug?: string | null
          updated_at?: string | null
          user_id: string
          website?: string | null
        }
        Update: {
          approval_status?: string
          approved_at?: string | null
          approved_by?: string | null
          business_address?: string
          business_category?: string
          business_description?: string | null
          business_name?: string
          city?: string
          contact_email?: string
          contact_person_name?: string
          contact_phone?: string
          created_at?: string | null
          id?: string
          is_active?: boolean
          is_premium?: boolean | null
          latitude?: number | null
          longitude?: number | null
          registration_number?: string
          slug?: string | null
          updated_at?: string | null
          user_id?: string
          website?: string | null
        }
        Relationships: []
      }
      vendors: {
        Row: {
          address: string
          area: string
          category: string
          city: string
          created_at: string | null
          description: string | null
          id: string
          image_url: string | null
          is_premium: boolean | null
          latitude: number | null
          longitude: number | null
          map_x: number | null
          map_y: number | null
          name: string
          phone: string | null
          slug: string
          updated_at: string | null
          website: string | null
        }
        Insert: {
          address: string
          area: string
          category: string
          city: string
          created_at?: string | null
          description?: string | null
          id?: string
          image_url?: string | null
          is_premium?: boolean | null
          latitude?: number | null
          longitude?: number | null
          map_x?: number | null
          map_y?: number | null
          name: string
          phone?: string | null
          slug: string
          updated_at?: string | null
          website?: string | null
        }
        Update: {
          address?: string
          area?: string
          category?: string
          city?: string
          created_at?: string | null
          description?: string | null
          id?: string
          image_url?: string | null
          is_premium?: boolean | null
          latitude?: number | null
          longitude?: number | null
          map_x?: number | null
          map_y?: number | null
          name?: string
          phone?: string | null
          slug?: string
          updated_at?: string | null
          website?: string | null
        }
        Relationships: []
      }
      writer_profiles: {
        Row: {
          approval_status: string
          approved_at: string | null
          approved_by: string | null
          bio: string | null
          bio_arabic: string | null
          blog_website: string | null
          created_at: string | null
          full_name: string
          full_name_arabic: string | null
          id: string
          instagram: string | null
          is_active: boolean
          linkedin: string | null
          specializations: string[] | null
          twitter: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          approval_status?: string
          approved_at?: string | null
          approved_by?: string | null
          bio?: string | null
          bio_arabic?: string | null
          blog_website?: string | null
          created_at?: string | null
          full_name: string
          full_name_arabic?: string | null
          id?: string
          instagram?: string | null
          is_active?: boolean
          linkedin?: string | null
          specializations?: string[] | null
          twitter?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          approval_status?: string
          approved_at?: string | null
          approved_by?: string | null
          bio?: string | null
          bio_arabic?: string | null
          blog_website?: string | null
          created_at?: string | null
          full_name?: string
          full_name_arabic?: string | null
          id?: string
          instagram?: string | null
          is_active?: boolean
          linkedin?: string | null
          specializations?: string[] | null
          twitter?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      expire_old_invitations: { Args: never; Returns: undefined }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "client" | "vendor" | "writer" | "admin"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["client", "vendor", "writer", "admin"],
    },
  },
} as const
