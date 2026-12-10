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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      admin_notifications: {
        Row: {
          body: string
          created_at: string
          id: string
          is_read: boolean
          link: string | null
          ref_id: string | null
          title: string
          type: string
        }
        ComputedFields: never
        Insert: {
          body?: string
          created_at?: string
          id?: string
          is_read?: boolean
          link?: string | null
          ref_id?: string | null
          title: string
          type: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          is_read?: boolean
          link?: string | null
          ref_id?: string | null
          title?: string
          type?: string
        }
        Relationships: []
      }
      ai_settings: {
        Row: {
          gemini_model: string
          id: number
          instructions: string
          knowledge: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          gemini_model?: string
          id?: number
          instructions?: string
          knowledge?: string
          updated_at?: string
        }
        Update: {
          gemini_model?: string
          id?: number
          instructions?: string
          knowledge?: string
          updated_at?: string
        }
        Relationships: []
      }
      app_secrets: {
        Row: {
          key: string
          updated_at: string
          value: string
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string
          value?: string
        }
        Update: {
          key?: string
          updated_at?: string
          value?: string
        }
        Relationships: []
      }
      blog_posts: {
        Row: {
          category: string
          content: string
          cover_url: string | null
          created_at: string
          excerpt: string
          featured: boolean
          id: string
          published: boolean
          published_at: string | null
          read_minutes: number | null
          slug: string
          sort_order: number
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          content?: string
          cover_url?: string | null
          created_at?: string
          excerpt?: string
          featured?: boolean
          id?: string
          published?: boolean
          published_at?: string | null
          read_minutes?: never
          slug: string
          sort_order?: number
          title: string
          updated_at?: string
        }
        Update: {
          category?: string
          content?: string
          cover_url?: string | null
          created_at?: string
          excerpt?: string
          featured?: boolean
          id?: string
          published?: boolean
          published_at?: string | null
          read_minutes?: never
          slug?: string
          sort_order?: number
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      booking_requests: {
        Row: {
          created_at: string
          details: NonNullable<Json>
          email: string
          id: string
          name: string
          phone: string
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          details: NonNullable<Json>
          email: string
          id?: string
          name: string
          phone: string
          status?: string
        }
        Update: {
          created_at?: string
          details?: NonNullable<Json>
          email?: string
          id?: string
          name?: string
          phone?: string
          status?: string
        }
        Relationships: []
      }
      booking_trips: {
        Row: {
          accuracy: number | null
          booking_id: string
          driver_earning: number | null
          latitude: number | null
          location_at: string | null
          longitude: number | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          accuracy?: number | null
          booking_id: string
          driver_earning?: number | null
          latitude?: number | null
          location_at?: string | null
          longitude?: number | null
          status?: string
          updated_at?: string
        }
        Update: {
          accuracy?: number | null
          booking_id?: string
          driver_earning?: number | null
          latitude?: number | null
          location_at?: string | null
          longitude?: number | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "booking_trips_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: true
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      bookings: {
        Row: {
          booking_number: string
          captcha_token: string | null
          chauffeur_id: string | null
          created_at: string
          details: NonNullable<Json>
          distance_km: number | null
          dropoff: string | null
          email: string
          fare: number | null
          flight: string | null
          id: string
          journey: string | null
          lead_id: string | null
          luggage: string | null
          name: string
          notes: string | null
          passengers: string | null
          payment_method: string | null
          payment_status: string
          phone: string | null
          pickup: string | null
          pickup_date: string | null
          pickup_time: string | null
          request_id: string | null
          service: string | null
          status: string
          vehicle: string | null
          vehicle_id: string | null
        }
        ComputedFields: never
        Insert: {
          booking_number?: string
          captcha_token?: string | null
          chauffeur_id?: string | null
          created_at?: string
          details?: NonNullable<Json>
          distance_km?: number | null
          dropoff?: string | null
          email: string
          fare?: number | null
          flight?: string | null
          id?: string
          journey?: string | null
          lead_id?: string | null
          luggage?: string | null
          name: string
          notes?: string | null
          passengers?: string | null
          payment_method?: string | null
          payment_status?: string
          phone?: string | null
          pickup?: string | null
          pickup_date?: string | null
          pickup_time?: string | null
          request_id?: string | null
          service?: string | null
          status?: string
          vehicle?: string | null
          vehicle_id?: string | null
        }
        Update: {
          booking_number?: string
          captcha_token?: string | null
          chauffeur_id?: string | null
          created_at?: string
          details?: NonNullable<Json>
          distance_km?: number | null
          dropoff?: string | null
          email?: string
          fare?: number | null
          flight?: string | null
          id?: string
          journey?: string | null
          lead_id?: string | null
          luggage?: string | null
          name?: string
          notes?: string | null
          passengers?: string | null
          payment_method?: string | null
          payment_status?: string
          phone?: string | null
          pickup?: string | null
          pickup_date?: string | null
          pickup_time?: string | null
          request_id?: string | null
          service?: string | null
          status?: string
          vehicle?: string | null
          vehicle_id?: string | null
        }
        Relationships: []
      }
      captcha_settings: {
        Row: {
          forms: NonNullable<Json>
          id: number
          provider: string
          recaptcha_site_key: string
          turnstile_site_key: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          forms?: NonNullable<Json>
          id?: number
          provider?: string
          recaptcha_site_key?: string
          turnstile_site_key?: string
          updated_at?: string
        }
        Update: {
          forms?: NonNullable<Json>
          id?: number
          provider?: string
          recaptcha_site_key?: string
          turnstile_site_key?: string
          updated_at?: string
        }
        Relationships: []
      }
      chat_messages: {
        Row: {
          content: string
          created_at: string
          id: string
          role: string
          session_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          id?: string
          role: string
          session_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          role?: string
          session_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_messages_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "chat_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_sessions: {
        Row: {
          admin_unread: boolean
          created_at: string
          email: string
          handoff_at: string | null
          id: string
          last_message_at: string
          name: string
          phone: string
          status: string
          token: string
        }
        ComputedFields: never
        Insert: {
          admin_unread?: boolean
          created_at?: string
          email: string
          handoff_at?: string | null
          id?: string
          last_message_at?: string
          name: string
          phone: string
          status?: string
          token?: string
        }
        Update: {
          admin_unread?: boolean
          created_at?: string
          email?: string
          handoff_at?: string | null
          id?: string
          last_message_at?: string
          name?: string
          phone?: string
          status?: string
          token?: string
        }
        Relationships: []
      }
      chauffeurs: {
        Row: {
          address: string | null
          created_at: string
          da_expiry: string | null
          da_number: string | null
          email: string | null
          emergency_contact: string | null
          hourly_rate: number
          id: string
          languages: string | null
          licence: string | null
          licence_expiry: string | null
          name: string
          notes: string | null
          phone: string | null
          photo_url: string | null
          rating: number
          status: string
          wwcc_expiry: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          created_at?: string
          da_expiry?: string | null
          da_number?: string | null
          email?: string | null
          emergency_contact?: string | null
          hourly_rate?: number
          id?: string
          languages?: string | null
          licence?: string | null
          licence_expiry?: string | null
          name: string
          notes?: string | null
          phone?: string | null
          photo_url?: string | null
          rating?: number
          status?: string
          wwcc_expiry?: string | null
        }
        Update: {
          address?: string | null
          created_at?: string
          da_expiry?: string | null
          da_number?: string | null
          email?: string | null
          emergency_contact?: string | null
          hourly_rate?: number
          id?: string
          languages?: string | null
          licence?: string | null
          licence_expiry?: string | null
          name?: string
          notes?: string | null
          phone?: string | null
          photo_url?: string | null
          rating?: number
          status?: string
          wwcc_expiry?: string | null
        }
        Relationships: []
      }
      company_settings: {
        Row: {
          abn: string
          address: string
          admin_fee_percent: number
          bank_account_name: string
          bank_account_number: string
          bank_bsb: string
          bank_details: string
          company_name: string
          date_format: string
          default_due_days: number
          email: string
          gst_percent: number
          id: number
          invoice_footer: string
          invoice_prefix: string
          payid: string
          payid_enabled: boolean
          payid_name: string
          payment_terms: string
          phone: string
          prices_include_gst: boolean
          quote_prefix: string
          session_timeout_minutes: number
          updated_at: string
          website: string
        }
        ComputedFields: never
        Insert: {
          abn?: string
          address?: string
          admin_fee_percent?: number
          bank_account_name?: string
          bank_account_number?: string
          bank_bsb?: string
          bank_details?: string
          company_name?: string
          date_format?: string
          default_due_days?: number
          email?: string
          gst_percent?: number
          id?: number
          invoice_footer?: string
          invoice_prefix?: string
          payid?: string
          payid_enabled?: boolean
          payid_name?: string
          payment_terms?: string
          phone?: string
          prices_include_gst?: boolean
          quote_prefix?: string
          session_timeout_minutes?: number
          updated_at?: string
          website?: string
        }
        Update: {
          abn?: string
          address?: string
          admin_fee_percent?: number
          bank_account_name?: string
          bank_account_number?: string
          bank_bsb?: string
          bank_details?: string
          company_name?: string
          date_format?: string
          default_due_days?: number
          email?: string
          gst_percent?: number
          id?: number
          invoice_footer?: string
          invoice_prefix?: string
          payid?: string
          payid_enabled?: boolean
          payid_name?: string
          payment_terms?: string
          phone?: string
          prices_include_gst?: boolean
          quote_prefix?: string
          session_timeout_minutes?: number
          updated_at?: string
          website?: string
        }
        Relationships: []
      }
      contact_messages: {
        Row: {
          captcha_token: string | null
          created_at: string
          email: string
          id: string
          is_read: boolean
          message: string
          name: string
          phone: string | null
          source: string
          subject: string | null
          submission_id: string | null
        }
        ComputedFields: never
        Insert: {
          captcha_token?: string | null
          created_at?: string
          email: string
          id?: string
          is_read?: boolean
          message: string
          name: string
          phone?: string | null
          source?: string
          subject?: string | null
          submission_id?: string | null
        }
        Update: {
          captcha_token?: string | null
          created_at?: string
          email?: string
          id?: string
          is_read?: boolean
          message?: string
          name?: string
          phone?: string | null
          source?: string
          subject?: string | null
          submission_id?: string | null
        }
        Relationships: []
      }
      contact_submissions: {
        Row: {
          created_at: string
          email: string
          enquiry_type: string
          id: string
          message: string
          name: string
          phone: string
          source: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          enquiry_type: string
          id?: string
          message: string
          name: string
          phone?: string
          source?: string
        }
        Update: {
          created_at?: string
          email?: string
          enquiry_type?: string
          id?: string
          message?: string
          name?: string
          phone?: string
          source?: string
        }
        Relationships: []
      }
      customers: {
        Row: {
          company: string | null
          created_at: string
          email: string | null
          id: string
          name: string
          notes: string | null
          phone: string | null
        }
        ComputedFields: never
        Insert: {
          company?: string | null
          created_at?: string
          email?: string | null
          id?: string
          name: string
          notes?: string | null
          phone?: string | null
        }
        Update: {
          company?: string | null
          created_at?: string
          email?: string | null
          id?: string
          name?: string
          notes?: string | null
          phone?: string | null
        }
        Relationships: []
      }
      driver_accounts: {
        Row: {
          chauffeur_id: string
          created_at: string
          email: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          chauffeur_id: string
          created_at?: string
          email: string
          user_id: string
        }
        Update: {
          chauffeur_id?: string
          created_at?: string
          email?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "driver_accounts_chauffeur_id_fkey"
            columns: ["chauffeur_id"]
            isOneToOne: true
            referencedRelation: "chauffeurs"
            referencedColumns: ["id"]
          },
        ]
      }
      editor_access: {
        Row: {
          active: boolean
          created_at: string
          email: string
          granted_by: string | null
          id: string
          name: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          email?: string
          granted_by?: string | null
          id?: string
          name?: string
          user_id: string
        }
        Update: {
          active?: boolean
          created_at?: string
          email?: string
          granted_by?: string | null
          id?: string
          name?: string
          user_id?: string
        }
        Relationships: []
      }
      email_campaigns: {
        Row: {
          audience: string
          body: string
          created_at: string
          id: string
          name: string
          status: string
          subject: string
        }
        ComputedFields: never
        Insert: {
          audience?: string
          body?: string
          created_at?: string
          id?: string
          name: string
          status?: string
          subject?: string
        }
        Update: {
          audience?: string
          body?: string
          created_at?: string
          id?: string
          name?: string
          status?: string
          subject?: string
        }
        Relationships: []
      }
      email_log: {
        Row: {
          created_at: string
          error: string | null
          event: string
          id: string
          ref: string | null
          status: string
          subject: string
          to_email: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error?: string | null
          event: string
          id?: string
          ref?: string | null
          status?: string
          subject?: string
          to_email: string
        }
        Update: {
          created_at?: string
          error?: string | null
          event?: string
          id?: string
          ref?: string | null
          status?: string
          subject?: string
          to_email?: string
        }
        Relationships: []
      }
      email_provider_settings: {
        Row: {
          from_email: string
          from_name: string
          id: number
          recovery_email: string
          reply_to: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          from_email?: string
          from_name?: string
          id?: number
          recovery_email?: string
          reply_to?: string
          updated_at?: string
        }
        Update: {
          from_email?: string
          from_name?: string
          id?: number
          recovery_email?: string
          reply_to?: string
          updated_at?: string
        }
        Relationships: []
      }
      email_templates: {
        Row: {
          body: string
          created_at: string
          id: string
          name: string
          subject: string
        }
        ComputedFields: never
        Insert: {
          body?: string
          created_at?: string
          id?: string
          name: string
          subject?: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          name?: string
          subject?: string
        }
        Relationships: []
      }
      fleet_cards: {
        Row: {
          asset_key: string | null
          brand: string
          created_at: string
          id: string
          image_url: string | null
          luggage: number | null
          model: string
          note: string
          passengers: number | null
          sort_order: number
          type: string
          visible: boolean
        }
        ComputedFields: never
        Insert: {
          asset_key?: string | null
          brand: string
          created_at?: string
          id?: string
          image_url?: string | null
          luggage?: number | null
          model: string
          note?: string
          passengers?: number | null
          sort_order?: number
          type?: string
          visible?: boolean
        }
        Update: {
          asset_key?: string | null
          brand?: string
          created_at?: string
          id?: string
          image_url?: string | null
          luggage?: number | null
          model?: string
          note?: string
          passengers?: number | null
          sort_order?: number
          type?: string
          visible?: boolean
        }
        Relationships: []
      }
      fleet_maintenance: {
        Row: {
          cost: number
          created_at: string
          done_on: string
          id: string
          kind: string
          notes: string | null
          odometer: number | null
          vehicle_id: string
          vendor: string | null
        }
        ComputedFields: never
        Insert: {
          cost?: number
          created_at?: string
          done_on?: string
          id?: string
          kind?: string
          notes?: string | null
          odometer?: number | null
          vehicle_id: string
          vendor?: string | null
        }
        Update: {
          cost?: number
          created_at?: string
          done_on?: string
          id?: string
          kind?: string
          notes?: string | null
          odometer?: number | null
          vehicle_id?: string
          vendor?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fleet_maintenance_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      gateway_secrets: {
        Row: {
          provider: string
          publishable_key: string | null
          secret_key: string | null
          updated_at: string
          webhook_secret: string | null
        }
        ComputedFields: never
        Insert: {
          provider: string
          publishable_key?: string | null
          secret_key?: string | null
          updated_at?: string
          webhook_secret?: string | null
        }
        Update: {
          provider?: string
          publishable_key?: string | null
          secret_key?: string | null
          updated_at?: string
          webhook_secret?: string | null
        }
        Relationships: []
      }
      invoices: {
        Row: {
          admin_fee_percent: number
          booking_id: string | null
          created_at: string
          customer_email: string | null
          customer_name: string
          discount: number
          due_at: string | null
          gst_percent: number
          id: string
          issued_at: string
          items: NonNullable<Json>
          kind: string
          notes: string | null
          number: string
          paid_at: string | null
          sent_at: string | null
          status: string
          subtotal: number
          total: number
        }
        ComputedFields: never
        Insert: {
          admin_fee_percent?: number
          booking_id?: string | null
          created_at?: string
          customer_email?: string | null
          customer_name: string
          discount?: number
          due_at?: string | null
          gst_percent?: number
          id?: string
          issued_at?: string
          items?: NonNullable<Json>
          kind?: string
          notes?: string | null
          number: string
          paid_at?: string | null
          sent_at?: string | null
          status?: string
          subtotal?: number
          total?: number
        }
        Update: {
          admin_fee_percent?: number
          booking_id?: string | null
          created_at?: string
          customer_email?: string | null
          customer_name?: string
          discount?: number
          due_at?: string | null
          gst_percent?: number
          id?: string
          issued_at?: string
          items?: NonNullable<Json>
          kind?: string
          notes?: string | null
          number?: string
          paid_at?: string | null
          sent_at?: string | null
          status?: string
          subtotal?: number
          total?: number
        }
        Relationships: []
      }
      lead_activities: {
        Row: {
          body: string
          created_at: string
          id: string
          kind: string
          lead_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          id?: string
          kind?: string
          lead_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          kind?: string
          lead_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lead_activities_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      leads: {
        Row: {
          created_at: string
          email: string | null
          estimated_value: number
          id: string
          message_id: string | null
          name: string
          notes: string | null
          phone: string | null
          service: string | null
          source: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string | null
          estimated_value?: number
          id?: string
          message_id?: string | null
          name: string
          notes?: string | null
          phone?: string | null
          service?: string | null
          source?: string
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string | null
          estimated_value?: number
          id?: string
          message_id?: string | null
          name?: string
          notes?: string | null
          phone?: string | null
          service?: string | null
          source?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      location_pages: {
        Row: {
          content: string
          created_at: string
          faqs: NonNullable<Json>
          headline: string
          hero_key: string | null
          hero_url: string | null
          highlights: NonNullable<Json>
          id: string
          intro: string
          latitude: number | null
          longitude: number | null
          meta_description: string
          nearby: string[]
          postcode: string
          published: boolean
          region: string
          seo_title: string
          slug: string
          sort_order: number
          suburb: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          content?: string
          created_at?: string
          faqs?: NonNullable<Json>
          headline?: string
          hero_key?: string | null
          hero_url?: string | null
          highlights?: NonNullable<Json>
          id?: string
          intro?: string
          latitude?: number | null
          longitude?: number | null
          meta_description?: string
          nearby?: string[]
          postcode?: string
          published?: boolean
          region?: string
          seo_title?: string
          slug: string
          sort_order?: number
          suburb: string
          updated_at?: string
        }
        Update: {
          content?: string
          created_at?: string
          faqs?: NonNullable<Json>
          headline?: string
          hero_key?: string | null
          hero_url?: string | null
          highlights?: NonNullable<Json>
          id?: string
          intro?: string
          latitude?: number | null
          longitude?: number | null
          meta_description?: string
          nearby?: string[]
          postcode?: string
          published?: boolean
          region?: string
          seo_title?: string
          slug?: string
          sort_order?: number
          suburb?: string
          updated_at?: string
        }
        Relationships: []
      }
      media_assets: {
        Row: {
          alt: string
          created_at: string
          id: string
          name: string
          path: string | null
          size: number
          url: string
        }
        ComputedFields: never
        Insert: {
          alt?: string
          created_at?: string
          id?: string
          name?: string
          path?: string | null
          size?: number
          url: string
        }
        Update: {
          alt?: string
          created_at?: string
          id?: string
          name?: string
          path?: string | null
          size?: number
          url?: string
        }
        Relationships: []
      }
      mkt_campaigns: {
        Row: {
          audience: NonNullable<Json>
          base_url: string | null
          created_at: string
          design: Json | null
          error: string | null
          from_email: string
          from_name: string
          id: string
          legacy_body: string | null
          name: string
          preheader: string
          reply_to: string
          scheduled_at: string | null
          sent_at: string | null
          status: string
          subject: string
          total_recipients: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          audience?: NonNullable<Json>
          base_url?: string | null
          created_at?: string
          design?: Json | null
          error?: string | null
          from_email?: string
          from_name?: string
          id?: string
          legacy_body?: string | null
          name: string
          preheader?: string
          reply_to?: string
          scheduled_at?: string | null
          sent_at?: string | null
          status?: string
          subject?: string
          total_recipients?: number
          updated_at?: string
        }
        Update: {
          audience?: NonNullable<Json>
          base_url?: string | null
          created_at?: string
          design?: Json | null
          error?: string | null
          from_email?: string
          from_name?: string
          id?: string
          legacy_body?: string | null
          name?: string
          preheader?: string
          reply_to?: string
          scheduled_at?: string | null
          sent_at?: string | null
          status?: string
          subject?: string
          total_recipients?: number
          updated_at?: string
        }
        Relationships: []
      }
      mkt_clicks: {
        Row: {
          campaign_id: string
          created_at: string
          id: string
          send_id: string
          url: string
        }
        ComputedFields: never
        Insert: {
          campaign_id: string
          created_at?: string
          id?: string
          send_id: string
          url: string
        }
        Update: {
          campaign_id?: string
          created_at?: string
          id?: string
          send_id?: string
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "mkt_clicks_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "mkt_campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mkt_clicks_send_id_fkey"
            columns: ["send_id"]
            isOneToOne: false
            referencedRelation: "mkt_sends"
            referencedColumns: ["id"]
          },
        ]
      }
      mkt_contacts: {
        Row: {
          company: string | null
          created_at: string
          email: string
          first_name: string
          id: string
          last_name: string
          lead_id: string | null
          notes: string | null
          phone: string | null
          source: string
          status: string
          tags: string[]
          unsub_token: string
          unsubscribed_at: string | null
        }
        ComputedFields: never
        Insert: {
          company?: string | null
          created_at?: string
          email: string
          first_name?: string
          id?: string
          last_name?: string
          lead_id?: string | null
          notes?: string | null
          phone?: string | null
          source?: string
          status?: string
          tags?: string[]
          unsub_token?: string
          unsubscribed_at?: string | null
        }
        Update: {
          company?: string | null
          created_at?: string
          email?: string
          first_name?: string
          id?: string
          last_name?: string
          lead_id?: string | null
          notes?: string | null
          phone?: string | null
          source?: string
          status?: string
          tags?: string[]
          unsub_token?: string
          unsubscribed_at?: string | null
        }
        Relationships: []
      }
      mkt_group_members: {
        Row: {
          contact_id: string
          created_at: string
          group_id: string
        }
        ComputedFields: never
        Insert: {
          contact_id: string
          created_at?: string
          group_id: string
        }
        Update: {
          contact_id?: string
          created_at?: string
          group_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "mkt_group_members_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "mkt_contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mkt_group_members_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "mkt_groups"
            referencedColumns: ["id"]
          },
        ]
      }
      mkt_groups: {
        Row: {
          color: string
          created_at: string
          description: string
          id: string
          kind: string
          name: string
          rules: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          color?: string
          created_at?: string
          description?: string
          id?: string
          kind?: string
          name: string
          rules?: NonNullable<Json>
        }
        Update: {
          color?: string
          created_at?: string
          description?: string
          id?: string
          kind?: string
          name?: string
          rules?: NonNullable<Json>
        }
        Relationships: []
      }
      mkt_sends: {
        Row: {
          campaign_id: string
          click_count: number
          clicked_at: string | null
          contact_id: string | null
          created_at: string
          email: string
          error: string | null
          id: string
          open_count: number
          opened_at: string | null
          sent_at: string | null
          status: string
          unsubscribed_at: string | null
        }
        ComputedFields: never
        Insert: {
          campaign_id: string
          click_count?: number
          clicked_at?: string | null
          contact_id?: string | null
          created_at?: string
          email: string
          error?: string | null
          id?: string
          open_count?: number
          opened_at?: string | null
          sent_at?: string | null
          status?: string
          unsubscribed_at?: string | null
        }
        Update: {
          campaign_id?: string
          click_count?: number
          clicked_at?: string | null
          contact_id?: string | null
          created_at?: string
          email?: string
          error?: string | null
          id?: string
          open_count?: number
          opened_at?: string | null
          sent_at?: string | null
          status?: string
          unsubscribed_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "mkt_sends_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "mkt_campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mkt_sends_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "mkt_contacts"
            referencedColumns: ["id"]
          },
        ]
      }
      mkt_settings: {
        Row: {
          default_from_name: string
          default_reply_to: string
          id: number
          sync_bookings: boolean
          sync_forms: boolean
          sync_leads: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          default_from_name?: string
          default_reply_to?: string
          id?: number
          sync_bookings?: boolean
          sync_forms?: boolean
          sync_leads?: boolean
          updated_at?: string
        }
        Update: {
          default_from_name?: string
          default_reply_to?: string
          id?: number
          sync_bookings?: boolean
          sync_forms?: boolean
          sync_leads?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      mkt_templates: {
        Row: {
          category: string
          created_at: string
          design: NonNullable<Json>
          id: string
          name: string
          subject: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          design?: NonNullable<Json>
          id?: string
          name: string
          subject?: string
          updated_at?: string
        }
        Update: {
          category?: string
          created_at?: string
          design?: NonNullable<Json>
          id?: string
          name?: string
          subject?: string
          updated_at?: string
        }
        Relationships: []
      }
      payid_payment_events: {
        Row: {
          action: string
          actor_id: string | null
          actor_name: string
          created_at: string
          from_status: string | null
          id: string
          note: string
          payid_payment_id: string
          to_status: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          actor_name?: string
          created_at?: string
          from_status?: string | null
          id?: string
          note?: string
          payid_payment_id: string
          to_status?: string | null
        }
        Update: {
          action?: string
          actor_id?: string | null
          actor_name?: string
          created_at?: string
          from_status?: string | null
          id?: string
          note?: string
          payid_payment_id?: string
          to_status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payid_payment_events_payid_payment_id_fkey"
            columns: ["payid_payment_id"]
            isOneToOne: false
            referencedRelation: "payid_payments"
            referencedColumns: ["id"]
          },
        ]
      }
      payid_payments: {
        Row: {
          access_token: string
          admin_note: string
          amount: number | null
          booking_id: string
          created_at: string
          customer_note: string
          id: string
          invoice_id: string | null
          payment_id: string | null
          receipt_mime: string | null
          receipt_name: string | null
          receipt_path: string | null
          receipt_size: number | null
          status: string
          submitted_at: string | null
          updated_at: string
          verified_at: string | null
          verified_by: string | null
          verified_by_name: string
        }
        ComputedFields: never
        Insert: {
          access_token?: string
          admin_note?: string
          amount?: number | null
          booking_id: string
          created_at?: string
          customer_note?: string
          id?: string
          invoice_id?: string | null
          payment_id?: string | null
          receipt_mime?: string | null
          receipt_name?: string | null
          receipt_path?: string | null
          receipt_size?: number | null
          status?: string
          submitted_at?: string | null
          updated_at?: string
          verified_at?: string | null
          verified_by?: string | null
          verified_by_name?: string
        }
        Update: {
          access_token?: string
          admin_note?: string
          amount?: number | null
          booking_id?: string
          created_at?: string
          customer_note?: string
          id?: string
          invoice_id?: string | null
          payment_id?: string | null
          receipt_mime?: string | null
          receipt_name?: string | null
          receipt_path?: string | null
          receipt_size?: number | null
          status?: string
          submitted_at?: string | null
          updated_at?: string
          verified_at?: string | null
          verified_by?: string | null
          verified_by_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "payid_payments_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: true
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_gateways: {
        Row: {
          enabled: boolean
          location_id: string | null
          mode: string
          provider: string
          public_key: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          enabled?: boolean
          location_id?: string | null
          mode?: string
          provider: string
          public_key?: string | null
          updated_at?: string
        }
        Update: {
          enabled?: boolean
          location_id?: string | null
          mode?: string
          provider?: string
          public_key?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      payment_links: {
        Row: {
          amount: number
          booking_id: string | null
          created_at: string
          external_id: string
          id: string
          invoice_id: string | null
          paid: boolean
          paid_at: string | null
          provider: string
          send_count: number
          sent_at: string | null
          sent_by: string | null
          sent_to: string | null
          url: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          booking_id?: string | null
          created_at?: string
          external_id: string
          id?: string
          invoice_id?: string | null
          paid?: boolean
          paid_at?: string | null
          provider: string
          send_count?: number
          sent_at?: string | null
          sent_by?: string | null
          sent_to?: string | null
          url: string
        }
        Update: {
          amount?: number
          booking_id?: string | null
          created_at?: string
          external_id?: string
          id?: string
          invoice_id?: string | null
          paid?: boolean
          paid_at?: string | null
          provider?: string
          send_count?: number
          sent_at?: string | null
          sent_by?: string | null
          sent_to?: string | null
          url?: string
        }
        Relationships: []
      }
      payments: {
        Row: {
          amount: number
          booking_id: string | null
          created_at: string
          id: string
          invoice_id: string | null
          method: string
          notes: string | null
          paid_at: string
          receipt_number: string | null
          reference: string | null
        }
        ComputedFields: never
        Insert: {
          amount?: number
          booking_id?: string | null
          created_at?: string
          id?: string
          invoice_id?: string | null
          method?: string
          notes?: string | null
          paid_at?: string
          receipt_number?: string | null
          reference?: string | null
        }
        Update: {
          amount?: number
          booking_id?: string | null
          created_at?: string
          id?: string
          invoice_id?: string | null
          method?: string
          notes?: string | null
          paid_at?: string
          receipt_number?: string | null
          reference?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payments_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          full_name: string
          id: string
          phone: string | null
          preferences: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          full_name?: string
          id: string
          phone?: string | null
          preferences?: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          full_name?: string
          id?: string
          phone?: string | null
          preferences?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: []
      }
      site_content: {
        Row: {
          key: string
          updated_at: string
          value: string
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string
          value?: string
        }
        Update: {
          key?: string
          updated_at?: string
          value?: string
        }
        Relationships: []
      }
      site_page_revisions: {
        Row: {
          blocks: NonNullable<Json>
          created_at: string
          id: string
          page_id: string
          seo: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          blocks: NonNullable<Json>
          created_at?: string
          id?: string
          page_id: string
          seo?: NonNullable<Json>
        }
        Update: {
          blocks?: NonNullable<Json>
          created_at?: string
          id?: string
          page_id?: string
          seo?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "site_page_revisions_page_id_fkey"
            columns: ["page_id"]
            isOneToOne: false
            referencedRelation: "site_pages"
            referencedColumns: ["id"]
          },
        ]
      }
      site_pages: {
        Row: {
          blocks: NonNullable<Json>
          builtin: boolean
          created_at: string
          draft_blocks: NonNullable<Json>
          id: string
          published_at: string | null
          seo: NonNullable<Json>
          slug: string
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          blocks?: NonNullable<Json>
          builtin?: boolean
          created_at?: string
          draft_blocks?: NonNullable<Json>
          id?: string
          published_at?: string | null
          seo?: NonNullable<Json>
          slug: string
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          blocks?: NonNullable<Json>
          builtin?: boolean
          created_at?: string
          draft_blocks?: NonNullable<Json>
          id?: string
          published_at?: string | null
          seo?: NonNullable<Json>
          slug?: string
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      site_redirects: {
        Row: {
          code: number
          created_at: string
          from_path: string
          id: string
          to_path: string
        }
        ComputedFields: never
        Insert: {
          code?: number
          created_at?: string
          from_path: string
          id?: string
          to_path: string
        }
        Update: {
          code?: number
          created_at?: string
          from_path?: string
          id?: string
          to_path?: string
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          custom_model_surcharge: number
          deposit_percent: number
          extra_km: number
          extra_per_km: number
          hourly_rate: number
          id: number
          min_fare: number
          min_km: number
          model_hourly_rates: NonNullable<Json>
          mpv_percent: number
          payments_enabled: boolean
          people_mover_multiplier: number
          per_km: number
          premium_percent: number
          return_multiplier: number
          suv_surcharge: number
          tier_km: number
          tier_per_km: number
          updated_at: string
          vehicle_adjustments: Json | null
        }
        ComputedFields: never
        Insert: {
          custom_model_surcharge?: number
          deposit_percent?: number
          extra_km?: number
          extra_per_km?: number
          hourly_rate?: number
          id?: number
          min_fare?: number
          min_km?: number
          model_hourly_rates?: NonNullable<Json>
          mpv_percent?: number
          payments_enabled?: boolean
          people_mover_multiplier?: number
          per_km?: number
          premium_percent?: number
          return_multiplier?: number
          suv_surcharge?: number
          tier_km?: number
          tier_per_km?: number
          updated_at?: string
          vehicle_adjustments?: Json | null
        }
        Update: {
          custom_model_surcharge?: number
          deposit_percent?: number
          extra_km?: number
          extra_per_km?: number
          hourly_rate?: number
          id?: number
          min_fare?: number
          min_km?: number
          model_hourly_rates?: NonNullable<Json>
          mpv_percent?: number
          payments_enabled?: boolean
          people_mover_multiplier?: number
          per_km?: number
          premium_percent?: number
          return_multiplier?: number
          suv_surcharge?: number
          tier_km?: number
          tier_per_km?: number
          updated_at?: string
          vehicle_adjustments?: Json | null
        }
        Relationships: []
      }
      team_members: {
        Row: {
          active: boolean
          created_at: string
          email: string
          id: string
          invited_at: string
          modules: string[]
          name: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          email: string
          id?: string
          invited_at?: string
          modules?: string[]
          name?: string
          user_id: string
        }
        Update: {
          active?: boolean
          created_at?: string
          email?: string
          id?: string
          invited_at?: string
          modules?: string[]
          name?: string
          user_id?: string
        }
        Relationships: []
      }
      trip_access: {
        Row: {
          booking_id: string
          customer_token: string
          driver_token: string
        }
        ComputedFields: never
        Insert: {
          booking_id: string
          customer_token?: string
          driver_token?: string
        }
        Update: {
          booking_id?: string
          customer_token?: string
          driver_token?: string
        }
        Relationships: [
          {
            foreignKeyName: "trip_access_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: true
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      trip_events: {
        Row: {
          actor: string
          booking_id: string
          created_at: string
          id: string
          note: string
          status: string
          waiting_minutes: number | null
        }
        ComputedFields: never
        Insert: {
          actor: string
          booking_id: string
          created_at?: string
          id?: string
          note?: string
          status: string
          waiting_minutes?: number | null
        }
        Update: {
          actor?: string
          booking_id?: string
          created_at?: string
          id?: string
          note?: string
          status?: string
          waiting_minutes?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "trip_events_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      vehicles: {
        Row: {
          category: string | null
          colour: string | null
          created_at: string
          default_chauffeur_id: string | null
          engine: string | null
          features: string | null
          fuel_type: string | null
          id: string
          image_url: string | null
          insurance_expiry: string | null
          luggage: number
          make: string | null
          model: string
          notes: string | null
          odometer: number
          purchase_date: string | null
          purchase_price: number | null
          rego: string | null
          rego_expiry: string | null
          seats: number
          service_due: string | null
          service_km: number | null
          status: string
          transmission: string | null
          vin: string | null
          year: number | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          colour?: string | null
          created_at?: string
          default_chauffeur_id?: string | null
          engine?: string | null
          features?: string | null
          fuel_type?: string | null
          id?: string
          image_url?: string | null
          insurance_expiry?: string | null
          luggage?: number
          make?: string | null
          model: string
          notes?: string | null
          odometer?: number
          purchase_date?: string | null
          purchase_price?: number | null
          rego?: string | null
          rego_expiry?: string | null
          seats?: number
          service_due?: string | null
          service_km?: number | null
          status?: string
          transmission?: string | null
          vin?: string | null
          year?: number | null
        }
        Update: {
          category?: string | null
          colour?: string | null
          created_at?: string
          default_chauffeur_id?: string | null
          engine?: string | null
          features?: string | null
          fuel_type?: string | null
          id?: string
          image_url?: string | null
          insurance_expiry?: string | null
          luggage?: number
          make?: string | null
          model?: string
          notes?: string | null
          odometer?: number
          purchase_date?: string | null
          purchase_price?: number | null
          rego?: string | null
          rego_expiry?: string | null
          seats?: number
          service_due?: string | null
          service_km?: number | null
          status?: string
          transmission?: string | null
          vin?: string | null
          year?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "vehicles_default_chauffeur_id_fkey"
            columns: ["default_chauffeur_id"]
            isOneToOne: false
            referencedRelation: "chauffeurs"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      can_edit_site: { Args: { _user_id: string }; Returns: boolean }
      collect_booking_cash: {
        Args: { bid: string; charge: number }
        Returns: string
      }
      collect_booking_payment: {
        Args: { bid: string; charge: number; method_value?: string }
        Returns: string
      }
      driver_availability: {
        Args: { _status: string; _user_id: string }
        Returns: undefined
      }
      has_module: {
        Args: { _module: string; _user_id: string }
        Returns: boolean
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_team_member: { Args: { _user_id: string }; Returns: boolean }
      link_trip_driver: {
        Args: { _email: string; _token: string; _user_id: string }
        Returns: undefined
      }
      payid_add_note: {
        Args: { actor: string; actor_label: string; note: string; pid: string }
        Returns: undefined
      }
      payid_approve: {
        Args: {
          actor: string
          actor_label: string
          charge: number
          note: string
          pid: string
        }
        Returns: string
      }
      payid_receipt_submitted: {
        Args: {
          file_name: string
          file_size: number
          mime: string
          note: string
          path: string
          tok: string
        }
        Returns: string
      }
      payid_refund: {
        Args: { actor: string; actor_label: string; note: string; pid: string }
        Returns: undefined
      }
      payid_set_status: {
        Args: {
          actor: string
          actor_label: string
          new_status: string
          note: string
          pid: string
        }
        Returns: undefined
      }
      prepare_booking_invoice: {
        Args: { bid: string; charge: number; payment_method_value: string }
        Returns: string
      }
      settle_stripe_link: {
        Args: { charge: number; external: string; ref: string }
        Returns: string
      }
      trip_location: {
        Args: {
          _accuracy?: number
          _booking_id: string
          _lat?: number
          _lng?: number
        }
        Returns: undefined
      }
      trip_location_secure: {
        Args: {
          _accuracy?: number
          _booking_id: string
          _lat?: number
          _lng?: number
          _token: string
        }
        Returns: undefined
      }
      trip_progress: {
        Args: {
          _actor: string
          _booking_id: string
          _note?: string
          _status: string
          _waiting?: number
        }
        Returns: undefined
      }
      trip_progress_secure: {
        Args: {
          _actor: string
          _booking_id: string
          _note?: string
          _status: string
          _token?: string
          _waiting?: number
        }
        Returns: undefined
      }
      yarra_upsert_customer: {
        Args: { _email: string; _name: string; _note: string; _phone: string }
        Returns: undefined
      }
    }
    Enums: {
      app_role: "admin"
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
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
      app_role: ["admin"],
    },
  },
} as const
