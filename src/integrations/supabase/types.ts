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
    PostgrestVersion: "12.2.12"
  }
  public: {
    Tables: {
      admin_sms_credits_history: {
        Row: {
          admin_name: string | null
          admin_user_id: string | null
          created_at: string
          credits_added: number
          id: string
          note: string | null
          shop_id: string
        }
        ComputedFields: never
        Insert: {
          admin_name?: string | null
          admin_user_id?: string | null
          created_at?: string
          credits_added: number
          id?: string
          note?: string | null
          shop_id: string
        }
        Update: {
          admin_name?: string | null
          admin_user_id?: string | null
          created_at?: string
          credits_added?: number
          id?: string
          note?: string | null
          shop_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "admin_sms_credits_history_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_engine_config: {
        Row: {
          api_key_name: string
          created_at: string
          encrypted_api_key: string | null
          id: string
          is_active: boolean
          model: string
          provider: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          api_key_name?: string
          created_at?: string
          encrypted_api_key?: string | null
          id?: string
          is_active?: boolean
          model?: string
          provider?: string
          updated_at?: string
        }
        Update: {
          api_key_name?: string
          created_at?: string
          encrypted_api_key?: string | null
          id?: string
          is_active?: boolean
          model?: string
          provider?: string
          updated_at?: string
        }
        Relationships: []
      }
      alert_history: {
        Row: {
          alert_id: string
          current_value: number | null
          id: string
          message_sent: string
          phone_number: string
          sent_at: string
          threshold_value: number | null
        }
        ComputedFields: never
        Insert: {
          alert_id: string
          current_value?: number | null
          id?: string
          message_sent: string
          phone_number: string
          sent_at?: string
          threshold_value?: number | null
        }
        Update: {
          alert_id?: string
          current_value?: number | null
          id?: string
          message_sent?: string
          phone_number?: string
          sent_at?: string
          threshold_value?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "alert_history_alert_id_fkey"
            columns: ["alert_id"]
            isOneToOne: false
            referencedRelation: "system_alerts"
            referencedColumns: ["id"]
          },
        ]
      }
      app_global_settings: {
        Row: {
          key: string
          updated_at: string
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string
          value: NonNullable<Json>
        }
        Update: {
          key?: string
          updated_at?: string
          value?: NonNullable<Json>
        }
        Relationships: []
      }
      appointments: {
        Row: {
          appointment_type: Database["public"]["Enums"]["appointment_type"]
          confirmation_token: string
          counter_proposal_datetime: string | null
          counter_proposal_message: string | null
          created_at: string
          customer_id: string | null
          device_info: Json | null
          duration_minutes: number
          id: string
          notes: string | null
          proposed_by: string
          sav_case_id: string | null
          shop_id: string
          start_datetime: string
          status: Database["public"]["Enums"]["appointment_status"]
          technician_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          appointment_type?: Database["public"]["Enums"]["appointment_type"]
          confirmation_token?: string
          counter_proposal_datetime?: string | null
          counter_proposal_message?: string | null
          created_at?: string
          customer_id?: string | null
          device_info?: Json | null
          duration_minutes?: number
          id?: string
          notes?: string | null
          proposed_by?: string
          sav_case_id?: string | null
          shop_id: string
          start_datetime: string
          status?: Database["public"]["Enums"]["appointment_status"]
          technician_id?: string | null
          updated_at?: string
        }
        Update: {
          appointment_type?: Database["public"]["Enums"]["appointment_type"]
          confirmation_token?: string
          counter_proposal_datetime?: string | null
          counter_proposal_message?: string | null
          created_at?: string
          customer_id?: string | null
          device_info?: Json | null
          duration_minutes?: number
          id?: string
          notes?: string | null
          proposed_by?: string
          sav_case_id?: string | null
          shop_id?: string
          start_datetime?: string
          status?: Database["public"]["Enums"]["appointment_status"]
          technician_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "appointments_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_sav_case_id_fkey"
            columns: ["sav_case_id"]
            isOneToOne: false
            referencedRelation: "sav_cases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_technician_id_fkey"
            columns: ["technician_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      buyback_customers: {
        Row: {
          city: string | null
          created_at: string
          email: string | null
          email_norm: string | null
          full_name: string
          id: string
          marketing_consent: boolean
          marketing_consent_at: string | null
          phone: string | null
          phone_norm: string | null
          postal_code: string | null
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          city?: string | null
          created_at?: string
          email?: string | null
          email_norm?: string | null
          full_name: string
          id?: string
          marketing_consent?: boolean
          marketing_consent_at?: string | null
          phone?: string | null
          phone_norm?: string | null
          postal_code?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          city?: string | null
          created_at?: string
          email?: string | null
          email_norm?: string | null
          full_name?: string
          id?: string
          marketing_consent?: boolean
          marketing_consent_at?: string | null
          phone?: string | null
          phone_norm?: string | null
          postal_code?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      buyback_messages: {
        Row: {
          body: string
          created_at: string
          id: string
          request_id: string
          sender: string
          sender_user_id: string | null
          shop_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          id?: string
          request_id: string
          sender: string
          sender_user_id?: string | null
          shop_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          request_id?: string
          sender?: string
          sender_user_id?: string | null
          shop_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "buyback_messages_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "buyback_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "buyback_messages_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      buyback_offers: {
        Row: {
          ai_high: number | null
          ai_low: number | null
          ai_mid: number | null
          amount: number
          conditions: string | null
          created_at: string
          id: string
          is_network_offer: boolean
          is_selected: boolean
          message: string | null
          request_id: string
          selected_at: string | null
          shop_id: string
          status: string
          updated_at: string
          valid_until: string | null
        }
        ComputedFields: never
        Insert: {
          ai_high?: number | null
          ai_low?: number | null
          ai_mid?: number | null
          amount: number
          conditions?: string | null
          created_at?: string
          id?: string
          is_network_offer?: boolean
          is_selected?: boolean
          message?: string | null
          request_id: string
          selected_at?: string | null
          shop_id: string
          status?: string
          updated_at?: string
          valid_until?: string | null
        }
        Update: {
          ai_high?: number | null
          ai_low?: number | null
          ai_mid?: number | null
          amount?: number
          conditions?: string | null
          created_at?: string
          id?: string
          is_network_offer?: boolean
          is_selected?: boolean
          message?: string | null
          request_id?: string
          selected_at?: string | null
          shop_id?: string
          status?: string
          updated_at?: string
          valid_until?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "buyback_offers_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "buyback_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "buyback_offers_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      buyback_requests: {
        Row: {
          accepted_offer_id: string | null
          answers: NonNullable<Json>
          brand: string | null
          buyback_customer_id: string | null
          category: string
          created_at: string
          customer_city: string | null
          customer_email: string | null
          customer_name: string
          customer_phone: string | null
          customer_postal_code: string | null
          id: string
          media: NonNullable<Json>
          media_expires_at: string
          model: string | null
          network_closed_at: string | null
          network_deadline: string | null
          network_open: boolean
          network_opened_at: string | null
          public_token: string
          shop_id: string | null
          shop_refusal_reason: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          accepted_offer_id?: string | null
          answers?: NonNullable<Json>
          brand?: string | null
          buyback_customer_id?: string | null
          category: string
          created_at?: string
          customer_city?: string | null
          customer_email?: string | null
          customer_name: string
          customer_phone?: string | null
          customer_postal_code?: string | null
          id?: string
          media?: NonNullable<Json>
          media_expires_at?: string
          model?: string | null
          network_closed_at?: string | null
          network_deadline?: string | null
          network_open?: boolean
          network_opened_at?: string | null
          public_token?: string
          shop_id?: string | null
          shop_refusal_reason?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          accepted_offer_id?: string | null
          answers?: NonNullable<Json>
          brand?: string | null
          buyback_customer_id?: string | null
          category?: string
          created_at?: string
          customer_city?: string | null
          customer_email?: string | null
          customer_name?: string
          customer_phone?: string | null
          customer_postal_code?: string | null
          id?: string
          media?: NonNullable<Json>
          media_expires_at?: string
          model?: string | null
          network_closed_at?: string | null
          network_deadline?: string | null
          network_open?: boolean
          network_opened_at?: string | null
          public_token?: string
          shop_id?: string | null
          shop_refusal_reason?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "buyback_requests_buyback_customer_id_fkey"
            columns: ["buyback_customer_id"]
            isOneToOne: false
            referencedRelation: "buyback_customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "buyback_requests_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      buyback_settings: {
        Row: {
          created_at: string
          id: boolean
          max_offers_to_client: number
          media_retention_days: number
          response_delay_hours: number
          selection_rule: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: boolean
          max_offers_to_client?: number
          media_retention_days?: number
          response_delay_hours?: number
          selection_rule?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: boolean
          max_offers_to_client?: number
          media_retention_days?: number
          response_delay_hours?: number
          selection_rule?: string
          updated_at?: string
        }
        Relationships: []
      }
      carousel_items: {
        Row: {
          created_at: string | null
          description: string | null
          display_order: number
          file_url: string | null
          id: string
          is_active: boolean
          media_type: string
          media_url: string
          title: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          description?: string | null
          display_order?: number
          file_url?: string | null
          id?: string
          is_active?: boolean
          media_type?: string
          media_url: string
          title: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          display_order?: number
          file_url?: string | null
          id?: string
          is_active?: boolean
          media_type?: string
          media_url?: string
          title?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      controller_tests: {
        Row: {
          brand: string | null
          created_at: string
          created_by: string | null
          id: string
          model: string | null
          report: NonNullable<Json>
          sav_case_id: string | null
          serial: string | null
          shop_id: string
        }
        ComputedFields: never
        Insert: {
          brand?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          model?: string | null
          report: NonNullable<Json>
          sav_case_id?: string | null
          serial?: string | null
          shop_id: string
        }
        Update: {
          brand?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          model?: string | null
          report?: NonNullable<Json>
          sav_case_id?: string | null
          serial?: string | null
          shop_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "controller_tests_sav_case_id_fkey"
            columns: ["sav_case_id"]
            isOneToOne: false
            referencedRelation: "sav_cases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "controller_tests_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      custom_widgets: {
        Row: {
          ai_interpretation: NonNullable<Json>
          chart_type: string | null
          created_at: string | null
          data_config: NonNullable<Json>
          data_source: string
          description: string | null
          display_config: Json | null
          display_order: number | null
          enabled: boolean | null
          id: string
          name: string
          original_prompt: string
          shop_id: string
          updated_at: string | null
          widget_type: string
        }
        ComputedFields: never
        Insert: {
          ai_interpretation: NonNullable<Json>
          chart_type?: string | null
          created_at?: string | null
          data_config: NonNullable<Json>
          data_source: string
          description?: string | null
          display_config?: Json | null
          display_order?: number | null
          enabled?: boolean | null
          id?: string
          name: string
          original_prompt: string
          shop_id: string
          updated_at?: string | null
          widget_type: string
        }
        Update: {
          ai_interpretation?: NonNullable<Json>
          chart_type?: string | null
          created_at?: string | null
          data_config?: NonNullable<Json>
          data_source?: string
          description?: string | null
          display_config?: Json | null
          display_order?: number | null
          enabled?: boolean | null
          id?: string
          name?: string
          original_prompt?: string
          shop_id?: string
          updated_at?: string | null
          widget_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "custom_widgets_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      customers: {
        Row: {
          address: string | null
          buyback_customer_id: string | null
          created_at: string
          email: string | null
          first_name: string
          id: string
          is_demo: boolean
          last_name: string
          phone: string | null
          shop_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          buyback_customer_id?: string | null
          created_at?: string
          email?: string | null
          first_name: string
          id?: string
          is_demo?: boolean
          last_name: string
          phone?: string | null
          shop_id?: string | null
          updated_at?: string
        }
        Update: {
          address?: string | null
          buyback_customer_id?: string | null
          created_at?: string
          email?: string | null
          first_name?: string
          id?: string
          is_demo?: boolean
          last_name?: string
          phone?: string | null
          shop_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "customers_buyback_customer_id_fkey"
            columns: ["buyback_customer_id"]
            isOneToOne: false
            referencedRelation: "buyback_customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "customers_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      daily_assistant_config: {
        Row: {
          analysis_priority: string | null
          created_at: string | null
          id: string
          late_threshold_days: number | null
          low_stock_threshold: number | null
          min_sav_age_days: number | null
          sav_statuses_included: string[] | null
          sav_types_included: string[] | null
          sections_enabled: Json | null
          shop_id: string
          tone: string | null
          top_items_count: number | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          analysis_priority?: string | null
          created_at?: string | null
          id?: string
          late_threshold_days?: number | null
          low_stock_threshold?: number | null
          min_sav_age_days?: number | null
          sav_statuses_included?: string[] | null
          sav_types_included?: string[] | null
          sections_enabled?: Json | null
          shop_id: string
          tone?: string | null
          top_items_count?: number | null
          updated_at?: string | null
        }
        Update: {
          analysis_priority?: string | null
          created_at?: string | null
          id?: string
          late_threshold_days?: number | null
          low_stock_threshold?: number | null
          min_sav_age_days?: number | null
          sav_statuses_included?: string[] | null
          sav_types_included?: string[] | null
          sections_enabled?: Json | null
          shop_id?: string
          tone?: string | null
          top_items_count?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "daily_assistant_config_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: true
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      default_role_permissions: {
        Row: {
          id: string
          permissions: NonNullable<Json>
          role: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          id?: string
          permissions?: NonNullable<Json>
          role: string
          updated_at?: string | null
        }
        Update: {
          id?: string
          permissions?: NonNullable<Json>
          role?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      device_diagnostics: {
        Row: {
          brand: string | null
          created_at: string
          customer_name: string | null
          customer_ticket: string | null
          fail_count: number | null
          failed_tests: string[]
          grade: string | null
          id: string
          imei: string | null
          model: string | null
          os: string | null
          pass_count: number | null
          payload: NonNullable<Json>
          platform: string | null
          public_token: string
          sav_case_id: string | null
          score: number | null
          serial: string | null
          shop_id: string
          technician: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          brand?: string | null
          created_at?: string
          customer_name?: string | null
          customer_ticket?: string | null
          fail_count?: number | null
          failed_tests?: string[]
          grade?: string | null
          id: string
          imei?: string | null
          model?: string | null
          os?: string | null
          pass_count?: number | null
          payload?: NonNullable<Json>
          platform?: string | null
          public_token: string
          sav_case_id?: string | null
          score?: number | null
          serial?: string | null
          shop_id: string
          technician?: string | null
          updated_at?: string
        }
        Update: {
          brand?: string | null
          created_at?: string
          customer_name?: string | null
          customer_ticket?: string | null
          fail_count?: number | null
          failed_tests?: string[]
          grade?: string | null
          id?: string
          imei?: string | null
          model?: string | null
          os?: string | null
          pass_count?: number | null
          payload?: NonNullable<Json>
          platform?: string | null
          public_token?: string
          sav_case_id?: string | null
          score?: number | null
          serial?: string | null
          shop_id?: string
          technician?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "device_diagnostics_sav_case_id_fkey"
            columns: ["sav_case_id"]
            isOneToOne: false
            referencedRelation: "sav_cases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "device_diagnostics_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      diagnostic_api_keys: {
        Row: {
          created_at: string
          id: string
          key_hash: string
          key_prefix: string
          last_used_at: string | null
          name: string
          revoked_at: string | null
          shop_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          key_hash: string
          key_prefix: string
          last_used_at?: string | null
          name: string
          revoked_at?: string | null
          shop_id: string
        }
        Update: {
          created_at?: string
          id?: string
          key_hash?: string
          key_prefix?: string
          last_used_at?: string | null
          name?: string
          revoked_at?: string | null
          shop_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "diagnostic_api_keys_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      email_send_logs: {
        Row: {
          context: string | null
          created_at: string
          error_message: string | null
          id: string
          provider: string
          shop_id: string | null
          status: string
          subject: string | null
          to_email: string
        }
        ComputedFields: never
        Insert: {
          context?: string | null
          created_at?: string
          error_message?: string | null
          id?: string
          provider: string
          shop_id?: string | null
          status: string
          subject?: string | null
          to_email: string
        }
        Update: {
          context?: string | null
          created_at?: string
          error_message?: string | null
          id?: string
          provider?: string
          shop_id?: string | null
          status?: string
          subject?: string | null
          to_email?: string
        }
        Relationships: [
          {
            foreignKeyName: "email_send_logs_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      global_sms_credits: {
        Row: {
          created_at: string
          id: string
          last_sync_at: string | null
          remaining_credits: number | null
          sync_status: string | null
          total_credits: number | null
          twilio_balance_usd: number | null
          updated_at: string
          used_credits: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          last_sync_at?: string | null
          remaining_credits?: never
          sync_status?: string | null
          total_credits?: number | null
          twilio_balance_usd?: number | null
          updated_at?: string
          used_credits?: number | null
        }
        Update: {
          created_at?: string
          id?: string
          last_sync_at?: string | null
          remaining_credits?: never
          sync_status?: string | null
          total_credits?: number | null
          twilio_balance_usd?: number | null
          updated_at?: string
          used_credits?: number | null
        }
        Relationships: []
      }
      help_bot_conversations: {
        Row: {
          created_at: string
          escalated: boolean
          escalation_summary: string | null
          id: string
          messages: NonNullable<Json>
          shop_id: string
          updated_at: string
          user_id: string
          user_name: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          escalated?: boolean
          escalation_summary?: string | null
          id?: string
          messages?: NonNullable<Json>
          shop_id: string
          updated_at?: string
          user_id: string
          user_name?: string | null
        }
        Update: {
          created_at?: string
          escalated?: boolean
          escalation_summary?: string | null
          id?: string
          messages?: NonNullable<Json>
          shop_id?: string
          updated_at?: string
          user_id?: string
          user_name?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "help_bot_conversations_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      help_bot_faq: {
        Row: {
          category: string | null
          click_count: number
          created_at: string
          id: string
          question: string
          shop_id: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          click_count?: number
          created_at?: string
          id?: string
          question: string
          shop_id?: string | null
        }
        Update: {
          category?: string | null
          click_count?: number
          created_at?: string
          id?: string
          question?: string
          shop_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "help_bot_faq_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      help_bot_knowledge: {
        Row: {
          answer: string
          category: string
          created_at: string | null
          id: string
          keywords: string[] | null
          question: string
          updated_at: string | null
          usage_count: number | null
        }
        ComputedFields: never
        Insert: {
          answer: string
          category: string
          created_at?: string | null
          id?: string
          keywords?: string[] | null
          question: string
          updated_at?: string | null
          usage_count?: number | null
        }
        Update: {
          answer?: string
          category?: string
          created_at?: string | null
          id?: string
          keywords?: string[] | null
          question?: string
          updated_at?: string | null
          usage_count?: number | null
        }
        Relationships: []
      }
      import_configurations: {
        Row: {
          column_mappings: NonNullable<Json>
          created_at: string
          id: string
          is_default: boolean
          name: string
          required_columns: string[]
          shop_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          column_mappings?: NonNullable<Json>
          created_at?: string
          id?: string
          is_default?: boolean
          name?: string
          required_columns?: string[]
          shop_id: string
          updated_at?: string
        }
        Update: {
          column_mappings?: NonNullable<Json>
          created_at?: string
          id?: string
          is_default?: boolean
          name?: string
          required_columns?: string[]
          shop_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      inventory_audit_logs: {
        Row: {
          action: string
          changed_by_name: string
          changed_by_profile_id: string | null
          created_at: string
          field_name: string | null
          id: string
          inventory_session_id: string
          inventory_session_item_id: string | null
          metadata: NonNullable<Json>
          new_value: string | null
          old_value: string | null
          shop_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          changed_by_name?: string
          changed_by_profile_id?: string | null
          created_at?: string
          field_name?: string | null
          id?: string
          inventory_session_id: string
          inventory_session_item_id?: string | null
          metadata?: NonNullable<Json>
          new_value?: string | null
          old_value?: string | null
          shop_id: string
        }
        Update: {
          action?: string
          changed_by_name?: string
          changed_by_profile_id?: string | null
          created_at?: string
          field_name?: string | null
          id?: string
          inventory_session_id?: string
          inventory_session_item_id?: string | null
          metadata?: NonNullable<Json>
          new_value?: string | null
          old_value?: string | null
          shop_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "inventory_audit_logs_changed_by_profile_id_fkey"
            columns: ["changed_by_profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_audit_logs_inventory_session_id_fkey"
            columns: ["inventory_session_id"]
            isOneToOne: false
            referencedRelation: "inventory_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_audit_logs_inventory_session_item_id_fkey"
            columns: ["inventory_session_item_id"]
            isOneToOne: false
            referencedRelation: "inventory_session_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_audit_logs_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      inventory_session_items: {
        Row: {
          applied_new_quantity: number | null
          applied_previous_quantity: number | null
          counted_at: string | null
          counted_quantity: number | null
          created_at: string
          entry_method: string | null
          expected_quantity: number
          id: string
          inventory_session_id: string
          is_missing: boolean
          last_scanned_code: string | null
          line_status: string
          notes: string | null
          part_id: string | null
          part_name: string
          part_reference: string | null
          part_sku: string | null
          part_supplier: string | null
          position: number
          scan_count: number
          shop_id: string
          unit_cost: number
          updated_at: string
          variance_quantity: number
          variance_value: number
        }
        ComputedFields: never
        Insert: {
          applied_new_quantity?: number | null
          applied_previous_quantity?: number | null
          counted_at?: string | null
          counted_quantity?: number | null
          created_at?: string
          entry_method?: string | null
          expected_quantity?: number
          id?: string
          inventory_session_id: string
          is_missing?: boolean
          last_scanned_code?: string | null
          line_status?: string
          notes?: string | null
          part_id?: string | null
          part_name: string
          part_reference?: string | null
          part_sku?: string | null
          part_supplier?: string | null
          position?: number
          scan_count?: number
          shop_id: string
          unit_cost?: number
          updated_at?: string
          variance_quantity?: number
          variance_value?: number
        }
        Update: {
          applied_new_quantity?: number | null
          applied_previous_quantity?: number | null
          counted_at?: string | null
          counted_quantity?: number | null
          created_at?: string
          entry_method?: string | null
          expected_quantity?: number
          id?: string
          inventory_session_id?: string
          is_missing?: boolean
          last_scanned_code?: string | null
          line_status?: string
          notes?: string | null
          part_id?: string | null
          part_name?: string
          part_reference?: string | null
          part_sku?: string | null
          part_supplier?: string | null
          position?: number
          scan_count?: number
          shop_id?: string
          unit_cost?: number
          updated_at?: string
          variance_quantity?: number
          variance_value?: number
        }
        Relationships: [
          {
            foreignKeyName: "inventory_session_items_inventory_session_id_fkey"
            columns: ["inventory_session_id"]
            isOneToOne: false
            referencedRelation: "inventory_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_session_items_part_id_fkey"
            columns: ["part_id"]
            isOneToOne: false
            referencedRelation: "parts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_session_items_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      inventory_sessions: {
        Row: {
          applied_at: string | null
          category_filter: Json | null
          completed_at: string | null
          counted_items: number
          counted_total_cost: number
          created_at: string
          created_by_name: string | null
          created_by_profile_id: string | null
          expected_total_cost: number
          forced_stop: boolean
          found_items: number
          id: string
          missing_items: number
          missing_total_cost: number
          mode: string
          name: string
          notes: string | null
          paused_at: string | null
          shop_id: string
          started_at: string | null
          status: string
          total_items: number
          updated_at: string
          variance_total_cost: number
          zone_filter: Json | null
        }
        ComputedFields: never
        Insert: {
          applied_at?: string | null
          category_filter?: Json | null
          completed_at?: string | null
          counted_items?: number
          counted_total_cost?: number
          created_at?: string
          created_by_name?: string | null
          created_by_profile_id?: string | null
          expected_total_cost?: number
          forced_stop?: boolean
          found_items?: number
          id?: string
          missing_items?: number
          missing_total_cost?: number
          mode?: string
          name: string
          notes?: string | null
          paused_at?: string | null
          shop_id: string
          started_at?: string | null
          status?: string
          total_items?: number
          updated_at?: string
          variance_total_cost?: number
          zone_filter?: Json | null
        }
        Update: {
          applied_at?: string | null
          category_filter?: Json | null
          completed_at?: string | null
          counted_items?: number
          counted_total_cost?: number
          created_at?: string
          created_by_name?: string | null
          created_by_profile_id?: string | null
          expected_total_cost?: number
          forced_stop?: boolean
          found_items?: number
          id?: string
          missing_items?: number
          missing_total_cost?: number
          mode?: string
          name?: string
          notes?: string | null
          paused_at?: string | null
          shop_id?: string
          started_at?: string | null
          status?: string
          total_items?: number
          updated_at?: string
          variance_total_cost?: number
          zone_filter?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "inventory_sessions_created_by_profile_id_fkey"
            columns: ["created_by_profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_sessions_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      invoice_config: {
        Row: {
          bank_details: Json | null
          company_address: string | null
          company_city: string | null
          company_email: string | null
          company_legal_form: string
          company_name: string
          company_phone: string | null
          company_postal_code: string | null
          company_siret: string | null
          company_vat_number: string | null
          company_website: string | null
          created_at: string
          footer_text: string | null
          header_logo_url: string | null
          header_text: string | null
          id: string
          legal_text: string | null
          service_name: string
          updated_at: string
          vat_rate: number
        }
        ComputedFields: never
        Insert: {
          bank_details?: Json | null
          company_address?: string | null
          company_city?: string | null
          company_email?: string | null
          company_legal_form?: string
          company_name?: string
          company_phone?: string | null
          company_postal_code?: string | null
          company_siret?: string | null
          company_vat_number?: string | null
          company_website?: string | null
          created_at?: string
          footer_text?: string | null
          header_logo_url?: string | null
          header_text?: string | null
          id?: string
          legal_text?: string | null
          service_name?: string
          updated_at?: string
          vat_rate?: number
        }
        Update: {
          bank_details?: Json | null
          company_address?: string | null
          company_city?: string | null
          company_email?: string | null
          company_legal_form?: string
          company_name?: string
          company_phone?: string | null
          company_postal_code?: string | null
          company_siret?: string | null
          company_vat_number?: string | null
          company_website?: string | null
          created_at?: string
          footer_text?: string | null
          header_logo_url?: string | null
          header_text?: string | null
          id?: string
          legal_text?: string | null
          service_name?: string
          updated_at?: string
          vat_rate?: number
        }
        Relationships: []
      }
      invoice_notifications_config: {
        Row: {
          created_at: string
          id: string
          in_app_enabled: boolean
          notification_type: string
          sms_enabled: boolean
          sms_message_template: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          in_app_enabled?: boolean
          notification_type: string
          sms_enabled?: boolean
          sms_message_template?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          in_app_enabled?: boolean
          notification_type?: string
          sms_enabled?: boolean
          sms_message_template?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      landing_content: {
        Row: {
          benefit_1_description: string | null
          benefit_1_title: string | null
          benefit_2_description: string | null
          benefit_2_title: string | null
          benefit_3_description: string | null
          benefit_3_title: string | null
          benefits_subtitle: string | null
          benefits_title: string | null
          cgu_content: string | null
          cgv_content: string | null
          contact_address: string | null
          contact_email: string | null
          contact_phone: string | null
          created_at: string
          cta_button_text: string | null
          cta_subtitle: string | null
          cta_title: string | null
          feature_1_description: string | null
          feature_1_title: string | null
          feature_2_description: string | null
          feature_2_title: string | null
          feature_3_description: string | null
          feature_3_title: string | null
          features_subtitle: string | null
          features_title: string | null
          footer_text: string | null
          hero_cta_primary: string | null
          hero_cta_secondary: string | null
          hero_subtitle: string | null
          hero_title: string | null
          id: string
          privacy_policy: string | null
          show_address: boolean | null
          show_carousel: boolean | null
          show_email: boolean | null
          show_phone: boolean | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          benefit_1_description?: string | null
          benefit_1_title?: string | null
          benefit_2_description?: string | null
          benefit_2_title?: string | null
          benefit_3_description?: string | null
          benefit_3_title?: string | null
          benefits_subtitle?: string | null
          benefits_title?: string | null
          cgu_content?: string | null
          cgv_content?: string | null
          contact_address?: string | null
          contact_email?: string | null
          contact_phone?: string | null
          created_at?: string
          cta_button_text?: string | null
          cta_subtitle?: string | null
          cta_title?: string | null
          feature_1_description?: string | null
          feature_1_title?: string | null
          feature_2_description?: string | null
          feature_2_title?: string | null
          feature_3_description?: string | null
          feature_3_title?: string | null
          features_subtitle?: string | null
          features_title?: string | null
          footer_text?: string | null
          hero_cta_primary?: string | null
          hero_cta_secondary?: string | null
          hero_subtitle?: string | null
          hero_title?: string | null
          id?: string
          privacy_policy?: string | null
          show_address?: boolean | null
          show_carousel?: boolean | null
          show_email?: boolean | null
          show_phone?: boolean | null
          updated_at?: string
        }
        Update: {
          benefit_1_description?: string | null
          benefit_1_title?: string | null
          benefit_2_description?: string | null
          benefit_2_title?: string | null
          benefit_3_description?: string | null
          benefit_3_title?: string | null
          benefits_subtitle?: string | null
          benefits_title?: string | null
          cgu_content?: string | null
          cgv_content?: string | null
          contact_address?: string | null
          contact_email?: string | null
          contact_phone?: string | null
          created_at?: string
          cta_button_text?: string | null
          cta_subtitle?: string | null
          cta_title?: string | null
          feature_1_description?: string | null
          feature_1_title?: string | null
          feature_2_description?: string | null
          feature_2_title?: string | null
          feature_3_description?: string | null
          feature_3_title?: string | null
          features_subtitle?: string | null
          features_title?: string | null
          footer_text?: string | null
          hero_cta_primary?: string | null
          hero_cta_secondary?: string | null
          hero_subtitle?: string | null
          hero_title?: string | null
          id?: string
          privacy_policy?: string | null
          show_address?: boolean | null
          show_carousel?: boolean | null
          show_email?: boolean | null
          show_phone?: boolean | null
          updated_at?: string
        }
        Relationships: []
      }
      loaner_equipment: {
        Row: {
          brand: string | null
          category: string
          color: string | null
          condition_photos: string[]
          created_at: string
          id: string
          imei: string | null
          model: string | null
          name: string
          notes: string | null
          photo_url: string | null
          serial_number: string | null
          shop_id: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          brand?: string | null
          category?: string
          color?: string | null
          condition_photos?: string[]
          created_at?: string
          id?: string
          imei?: string | null
          model?: string | null
          name: string
          notes?: string | null
          photo_url?: string | null
          serial_number?: string | null
          shop_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          brand?: string | null
          category?: string
          color?: string | null
          condition_photos?: string[]
          created_at?: string
          id?: string
          imei?: string | null
          model?: string | null
          name?: string
          notes?: string | null
          photo_url?: string | null
          serial_number?: string | null
          shop_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "loaner_equipment_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      loaner_loans: {
        Row: {
          created_at: string
          created_by: string | null
          customer_id: string | null
          deposit_amount: number | null
          equipment_id: string
          expected_return_at: string | null
          id: string
          loan_condition: string | null
          loaned_at: string
          notes: string | null
          return_condition: string | null
          return_photos: NonNullable<Json>
          return_token: string
          returned_at: string | null
          sav_case_id: string | null
          shop_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          customer_id?: string | null
          deposit_amount?: number | null
          equipment_id: string
          expected_return_at?: string | null
          id?: string
          loan_condition?: string | null
          loaned_at?: string
          notes?: string | null
          return_condition?: string | null
          return_photos?: NonNullable<Json>
          return_token?: string
          returned_at?: string | null
          sav_case_id?: string | null
          shop_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          customer_id?: string | null
          deposit_amount?: number | null
          equipment_id?: string
          expected_return_at?: string | null
          id?: string
          loan_condition?: string | null
          loaned_at?: string
          notes?: string | null
          return_condition?: string | null
          return_photos?: NonNullable<Json>
          return_token?: string
          returned_at?: string | null
          sav_case_id?: string | null
          shop_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "loaner_loans_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "loaner_loans_equipment_id_fkey"
            columns: ["equipment_id"]
            isOneToOne: false
            referencedRelation: "loaner_equipment"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "loaner_loans_sav_case_id_fkey"
            columns: ["sav_case_id"]
            isOneToOne: false
            referencedRelation: "sav_cases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "loaner_loans_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      messaging_providers: {
        Row: {
          created_at: string
          encrypted_config: Json | null
          from_address: string | null
          id: string
          is_active: boolean
          name: string
          provider: string
          type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          encrypted_config?: Json | null
          from_address?: string | null
          id?: string
          is_active?: boolean
          name: string
          provider: string
          type: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          encrypted_config?: Json | null
          from_address?: string | null
          id?: string
          is_active?: boolean
          name?: string
          provider?: string
          type?: string
          updated_at?: string
        }
        Relationships: []
      }
      mobile_sav_sessions: {
        Row: {
          created_at: string
          created_by: string
          expires_at: string
          id: string
          payload: Json | null
          sav_case_id: string | null
          shop_id: string
          status: string
          token: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string
          expires_at?: string
          id?: string
          payload?: Json | null
          sav_case_id?: string | null
          shop_id: string
          status?: string
          token?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          expires_at?: string
          id?: string
          payload?: Json | null
          sav_case_id?: string | null
          shop_id?: string
          status?: string
          token?: string
          updated_at?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          created_at: string
          id: string
          message: string
          part_id: string | null
          read: boolean
          sav_case_id: string | null
          shop_id: string
          support_ticket_id: string | null
          title: string
          type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          message: string
          part_id?: string | null
          read?: boolean
          sav_case_id?: string | null
          shop_id: string
          support_ticket_id?: string | null
          title: string
          type: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          message?: string
          part_id?: string | null
          read?: boolean
          sav_case_id?: string | null
          shop_id?: string
          support_ticket_id?: string | null
          title?: string
          type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_part_id_fkey"
            columns: ["part_id"]
            isOneToOne: false
            referencedRelation: "parts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_sav_case_id_fkey"
            columns: ["sav_case_id"]
            isOneToOne: false
            referencedRelation: "sav_cases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_support_ticket_id_fkey"
            columns: ["support_ticket_id"]
            isOneToOne: false
            referencedRelation: "support_tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      onboarding_feedback: {
        Row: {
          answers: NonNullable<Json>
          comment: string | null
          created_at: string
          id: string
          kind: string
          shop_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          answers?: NonNullable<Json>
          comment?: string | null
          created_at?: string
          id?: string
          kind: string
          shop_id?: string | null
          user_id?: string
        }
        Update: {
          answers?: NonNullable<Json>
          comment?: string | null
          created_at?: string
          id?: string
          kind?: string
          shop_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "onboarding_feedback_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      order_items: {
        Row: {
          created_at: string
          id: string
          ordered: boolean
          part_id: string
          part_name: string
          part_reference: string | null
          priority: string
          quantity_needed: number
          quote_id: string | null
          reason: string
          sav_case_id: string | null
          shop_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          ordered?: boolean
          part_id: string
          part_name: string
          part_reference?: string | null
          priority?: string
          quantity_needed?: number
          quote_id?: string | null
          reason: string
          sav_case_id?: string | null
          shop_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          ordered?: boolean
          part_id?: string
          part_name?: string
          part_reference?: string | null
          priority?: string
          quantity_needed?: number
          quote_id?: string | null
          reason?: string
          sav_case_id?: string | null
          shop_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "order_items_part_id_fkey"
            columns: ["part_id"]
            isOneToOne: false
            referencedRelation: "parts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_quote_id_fkey"
            columns: ["quote_id"]
            isOneToOne: false
            referencedRelation: "quotes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_sav_case_id_fkey"
            columns: ["sav_case_id"]
            isOneToOne: false
            referencedRelation: "sav_cases"
            referencedColumns: ["id"]
          },
        ]
      }
      part_categories: {
        Row: {
          color: string | null
          created_at: string
          description: string | null
          display_order: number
          id: string
          name: string
          shop_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          color?: string | null
          created_at?: string
          description?: string | null
          display_order?: number
          id?: string
          name: string
          shop_id: string
          updated_at?: string
        }
        Update: {
          color?: string | null
          created_at?: string
          description?: string | null
          display_order?: number
          id?: string
          name?: string
          shop_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "part_categories_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      partner_price_items: {
        Row: {
          components: NonNullable<Json>
          created_at: string
          delay_days: number | null
          device_family: string | null
          display_order: number
          id: string
          kind: string
          label: string
          note: string | null
          part_id: string | null
          pro_price: number | null
          profile_id: string
          public_price: number | null
          published: boolean
          shop_id: string
          updated_at: string
          visible_pro: boolean
          visible_public: boolean
        }
        ComputedFields: never
        Insert: {
          components?: NonNullable<Json>
          created_at?: string
          delay_days?: number | null
          device_family?: string | null
          display_order?: number
          id?: string
          kind?: string
          label: string
          note?: string | null
          part_id?: string | null
          pro_price?: number | null
          profile_id: string
          public_price?: number | null
          published?: boolean
          shop_id: string
          updated_at?: string
          visible_pro?: boolean
          visible_public?: boolean
        }
        Update: {
          components?: NonNullable<Json>
          created_at?: string
          delay_days?: number | null
          device_family?: string | null
          display_order?: number
          id?: string
          kind?: string
          label?: string
          note?: string | null
          part_id?: string | null
          pro_price?: number | null
          profile_id?: string
          public_price?: number | null
          published?: boolean
          shop_id?: string
          updated_at?: string
          visible_pro?: boolean
          visible_public?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "partner_price_items_part_id_fkey"
            columns: ["part_id"]
            isOneToOne: false
            referencedRelation: "parts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "partner_price_items_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "partner_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "partner_price_items_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      partner_profiles: {
        Row: {
          avg_delay_days: number | null
          certifications: string | null
          city: string | null
          coverage_area: string | null
          created_at: string
          description: string | null
          failure_policy: string | null
          id: string
          is_published: boolean
          logo_url: string | null
          postal_code: string | null
          prices_include_vat: boolean
          public_email: string | null
          public_name: string
          public_phone: string | null
          return_policy: string | null
          shipping_modes: string | null
          shop_id: string
          slug: string | null
          specialties: string | null
          specialty_tags: string[]
          updated_at: string
          vat_exempt: boolean
          vat_rate: number
          visible_pro: boolean
          visible_public: boolean
          warranty_terms: string | null
          website_url: string | null
        }
        ComputedFields: never
        Insert: {
          avg_delay_days?: number | null
          certifications?: string | null
          city?: string | null
          coverage_area?: string | null
          created_at?: string
          description?: string | null
          failure_policy?: string | null
          id?: string
          is_published?: boolean
          logo_url?: string | null
          postal_code?: string | null
          prices_include_vat?: boolean
          public_email?: string | null
          public_name: string
          public_phone?: string | null
          return_policy?: string | null
          shipping_modes?: string | null
          shop_id: string
          slug?: string | null
          specialties?: string | null
          specialty_tags?: string[]
          updated_at?: string
          vat_exempt?: boolean
          vat_rate?: number
          visible_pro?: boolean
          visible_public?: boolean
          warranty_terms?: string | null
          website_url?: string | null
        }
        Update: {
          avg_delay_days?: number | null
          certifications?: string | null
          city?: string | null
          coverage_area?: string | null
          created_at?: string
          description?: string | null
          failure_policy?: string | null
          id?: string
          is_published?: boolean
          logo_url?: string | null
          postal_code?: string | null
          prices_include_vat?: boolean
          public_email?: string | null
          public_name?: string
          public_phone?: string | null
          return_policy?: string | null
          shipping_modes?: string | null
          shop_id?: string
          slug?: string | null
          specialties?: string | null
          specialty_tags?: string[]
          updated_at?: string
          vat_exempt?: boolean
          vat_rate?: number
          visible_pro?: boolean
          visible_public?: boolean
          warranty_terms?: string | null
          website_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "partner_profiles_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: true
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      parts: {
        Row: {
          category_id: string | null
          color: string | null
          created_at: string
          id: string
          is_demo: boolean
          is_service: boolean
          labor_cost: number | null
          min_stock: number | null
          name: string
          notes: string | null
          photo_url: string | null
          price_last_updated: string | null
          purchase_price: number | null
          quantity: number | null
          reference: string | null
          reserved_quantity: number | null
          selling_price: number | null
          shop_id: string | null
          sku: string | null
          storage_zone_id: string | null
          supplier: string | null
          supplier_id: string | null
          time_minutes: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category_id?: string | null
          color?: string | null
          created_at?: string
          id?: string
          is_demo?: boolean
          is_service?: boolean
          labor_cost?: number | null
          min_stock?: number | null
          name: string
          notes?: string | null
          photo_url?: string | null
          price_last_updated?: string | null
          purchase_price?: number | null
          quantity?: number | null
          reference?: string | null
          reserved_quantity?: number | null
          selling_price?: number | null
          shop_id?: string | null
          sku?: string | null
          storage_zone_id?: string | null
          supplier?: string | null
          supplier_id?: string | null
          time_minutes?: number
          updated_at?: string
        }
        Update: {
          category_id?: string | null
          color?: string | null
          created_at?: string
          id?: string
          is_demo?: boolean
          is_service?: boolean
          labor_cost?: number | null
          min_stock?: number | null
          name?: string
          notes?: string | null
          photo_url?: string | null
          price_last_updated?: string | null
          purchase_price?: number | null
          quantity?: number | null
          reference?: string | null
          reserved_quantity?: number | null
          selling_price?: number | null
          shop_id?: string | null
          sku?: string | null
          storage_zone_id?: string | null
          supplier?: string | null
          supplier_id?: string | null
          time_minutes?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "parts_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "part_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "parts_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "parts_storage_zone_id_fkey"
            columns: ["storage_zone_id"]
            isOneToOne: false
            referencedRelation: "storage_zones"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "parts_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      product_families: {
        Row: {
          color: string | null
          created_at: string
          display_order: number
          icon: string | null
          id: string
          is_active: boolean
          name: string
          shop_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          color?: string | null
          created_at?: string
          display_order?: number
          icon?: string | null
          id?: string
          is_active?: boolean
          name: string
          shop_id: string
          updated_at?: string
        }
        Update: {
          color?: string | null
          created_at?: string
          display_order?: number
          icon?: string | null
          id?: string
          is_active?: boolean
          name?: string
          shop_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_families_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          first_name: string | null
          id: string
          last_login_city: string | null
          last_login_country: string | null
          last_name: string | null
          must_change_password: boolean
          phone: string | null
          role: Database["public"]["Enums"]["user_role"]
          shop_id: string | null
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          first_name?: string | null
          id?: string
          last_login_city?: string | null
          last_login_country?: string | null
          last_name?: string | null
          must_change_password?: boolean
          phone?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          shop_id?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          first_name?: string | null
          id?: string
          last_login_city?: string | null
          last_login_country?: string | null
          last_name?: string | null
          must_change_password?: boolean
          phone?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          shop_id?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "profiles_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      prospect_notes: {
        Row: {
          author_id: string | null
          author_name: string | null
          content: string
          created_at: string
          id: string
          prospect_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author_id?: string | null
          author_name?: string | null
          content: string
          created_at?: string
          id?: string
          prospect_id: string
          updated_at?: string
        }
        Update: {
          author_id?: string | null
          author_name?: string | null
          content?: string
          created_at?: string
          id?: string
          prospect_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "prospect_notes_prospect_id_fkey"
            columns: ["prospect_id"]
            isOneToOne: false
            referencedRelation: "prospects"
            referencedColumns: ["id"]
          },
        ]
      }
      prospects: {
        Row: {
          company_name: string
          created_at: string
          email: string
          first_name: string
          free_message: string | null
          id: string
          interested_in_beta: boolean
          interested_in_demo: boolean
          interested_in_recontact: boolean
          last_name: string
          phone: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          company_name: string
          created_at?: string
          email: string
          first_name: string
          free_message?: string | null
          id?: string
          interested_in_beta?: boolean
          interested_in_demo?: boolean
          interested_in_recontact?: boolean
          last_name: string
          phone?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          company_name?: string
          created_at?: string
          email?: string
          first_name?: string
          free_message?: string | null
          id?: string
          interested_in_beta?: boolean
          interested_in_demo?: boolean
          interested_in_recontact?: boolean
          last_name?: string
          phone?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      quotes: {
        Row: {
          accepted_at: string | null
          accepted_by: string | null
          created_at: string
          customer_email: string | null
          customer_id: string | null
          customer_name: string
          customer_phone: string | null
          deposit_amount: number | null
          device_brand: string | null
          device_imei: string | null
          device_model: string | null
          discount_info: Json | null
          id: string
          items: NonNullable<Json>
          problem_description: string | null
          quote_date: string | null
          quote_number: string
          rejected_at: string | null
          rejection_reason: string | null
          repair_notes: string | null
          sav_case_id: string | null
          sav_type: string | null
          shop_id: string
          sku: string | null
          sms_sent_at: string | null
          status: string
          total_amount: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          accepted_by?: string | null
          created_at?: string
          customer_email?: string | null
          customer_id?: string | null
          customer_name: string
          customer_phone?: string | null
          deposit_amount?: number | null
          device_brand?: string | null
          device_imei?: string | null
          device_model?: string | null
          discount_info?: Json | null
          id?: string
          items?: NonNullable<Json>
          problem_description?: string | null
          quote_date?: string | null
          quote_number: string
          rejected_at?: string | null
          rejection_reason?: string | null
          repair_notes?: string | null
          sav_case_id?: string | null
          sav_type?: string | null
          shop_id: string
          sku?: string | null
          sms_sent_at?: string | null
          status?: string
          total_amount?: number
          updated_at?: string
        }
        Update: {
          accepted_at?: string | null
          accepted_by?: string | null
          created_at?: string
          customer_email?: string | null
          customer_id?: string | null
          customer_name?: string
          customer_phone?: string | null
          deposit_amount?: number | null
          device_brand?: string | null
          device_imei?: string | null
          device_model?: string | null
          discount_info?: Json | null
          id?: string
          items?: NonNullable<Json>
          problem_description?: string | null
          quote_date?: string | null
          quote_number?: string
          rejected_at?: string | null
          rejection_reason?: string | null
          repair_notes?: string | null
          sav_case_id?: string | null
          sav_type?: string | null
          shop_id?: string
          sku?: string | null
          sms_sent_at?: string | null
          status?: string
          total_amount?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "quotes_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quotes_sav_case_id_fkey"
            columns: ["sav_case_id"]
            isOneToOne: false
            referencedRelation: "sav_cases"
            referencedColumns: ["id"]
          },
        ]
      }
      satisfaction_surveys: {
        Row: {
          access_token: string
          comment: string | null
          completed_at: string | null
          created_at: string
          customer_id: string | null
          id: string
          rating: number | null
          sav_case_id: string | null
          sent_at: string | null
          sent_via: string | null
          shop_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          access_token: string
          comment?: string | null
          completed_at?: string | null
          created_at?: string
          customer_id?: string | null
          id?: string
          rating?: number | null
          sav_case_id?: string | null
          sent_at?: string | null
          sent_via?: string | null
          shop_id: string
          updated_at?: string
        }
        Update: {
          access_token?: string
          comment?: string | null
          completed_at?: string | null
          created_at?: string
          customer_id?: string | null
          id?: string
          rating?: number | null
          sav_case_id?: string | null
          sent_at?: string | null
          sent_via?: string | null
          shop_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "satisfaction_surveys_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "satisfaction_surveys_sav_case_id_fkey"
            columns: ["sav_case_id"]
            isOneToOne: false
            referencedRelation: "sav_cases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "satisfaction_surveys_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      sav_audit_logs: {
        Row: {
          action: string
          changed_by_name: string
          changed_by_user_id: string | null
          created_at: string | null
          field_name: string | null
          id: string
          new_value: string | null
          old_value: string | null
          sav_case_id: string
          shop_id: string
          table_name: string
        }
        ComputedFields: never
        Insert: {
          action: string
          changed_by_name: string
          changed_by_user_id?: string | null
          created_at?: string | null
          field_name?: string | null
          id?: string
          new_value?: string | null
          old_value?: string | null
          sav_case_id: string
          shop_id: string
          table_name: string
        }
        Update: {
          action?: string
          changed_by_name?: string
          changed_by_user_id?: string | null
          created_at?: string | null
          field_name?: string | null
          id?: string
          new_value?: string | null
          old_value?: string | null
          sav_case_id?: string
          shop_id?: string
          table_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "sav_audit_logs_sav_case_id_fkey"
            columns: ["sav_case_id"]
            isOneToOne: false
            referencedRelation: "sav_cases"
            referencedColumns: ["id"]
          },
        ]
      }
      sav_cases: {
        Row: {
          accessories: Json | null
          ai_diagnostic: string | null
          ai_diagnostic_generated_at: string | null
          attachments: Json | null
          case_number: string
          closure_history: Json | null
          controller_test: Json | null
          created_at: string
          customer_id: string | null
          deposit_amount: number | null
          details_updated_at: string | null
          device_brand: string | null
          device_color: string | null
          device_grade: string | null
          device_imei: string | null
          device_model: string | null
          discount_info: Json | null
          id: string
          is_demo: boolean
          partial_takeover: boolean | null
          private_comments: string | null
          problem_description: string | null
          product_family_id: string | null
          repair_notes: string | null
          sav_type: string
          security_codes: Json | null
          shop_id: string | null
          sku: string | null
          status: string
          taken_over: boolean
          taken_over_at: string | null
          taken_over_by: string | null
          takeover_amount: number | null
          technician_comments: string | null
          technician_id: string | null
          total_cost: number | null
          total_time_minutes: number | null
          tracked_product_id: string | null
          tracking_slug: string | null
          unlock_pattern: Json | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          accessories?: Json | null
          ai_diagnostic?: string | null
          ai_diagnostic_generated_at?: string | null
          attachments?: Json | null
          case_number: string
          closure_history?: Json | null
          controller_test?: Json | null
          created_at?: string
          customer_id?: string | null
          deposit_amount?: number | null
          details_updated_at?: string | null
          device_brand?: string | null
          device_color?: string | null
          device_grade?: string | null
          device_imei?: string | null
          device_model?: string | null
          discount_info?: Json | null
          id?: string
          is_demo?: boolean
          partial_takeover?: boolean | null
          private_comments?: string | null
          problem_description?: string | null
          product_family_id?: string | null
          repair_notes?: string | null
          sav_type: string
          security_codes?: Json | null
          shop_id?: string | null
          sku?: string | null
          status?: string
          taken_over?: boolean
          taken_over_at?: string | null
          taken_over_by?: string | null
          takeover_amount?: number | null
          technician_comments?: string | null
          technician_id?: string | null
          total_cost?: number | null
          total_time_minutes?: number | null
          tracked_product_id?: string | null
          tracking_slug?: string | null
          unlock_pattern?: Json | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          accessories?: Json | null
          ai_diagnostic?: string | null
          ai_diagnostic_generated_at?: string | null
          attachments?: Json | null
          case_number?: string
          closure_history?: Json | null
          controller_test?: Json | null
          created_at?: string
          customer_id?: string | null
          deposit_amount?: number | null
          details_updated_at?: string | null
          device_brand?: string | null
          device_color?: string | null
          device_grade?: string | null
          device_imei?: string | null
          device_model?: string | null
          discount_info?: Json | null
          id?: string
          is_demo?: boolean
          partial_takeover?: boolean | null
          private_comments?: string | null
          problem_description?: string | null
          product_family_id?: string | null
          repair_notes?: string | null
          sav_type?: string
          security_codes?: Json | null
          shop_id?: string | null
          sku?: string | null
          status?: string
          taken_over?: boolean
          taken_over_at?: string | null
          taken_over_by?: string | null
          takeover_amount?: number | null
          technician_comments?: string | null
          technician_id?: string | null
          total_cost?: number | null
          total_time_minutes?: number | null
          tracked_product_id?: string | null
          tracking_slug?: string | null
          unlock_pattern?: Json | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sav_cases_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sav_cases_product_family_id_fkey"
            columns: ["product_family_id"]
            isOneToOne: false
            referencedRelation: "product_families"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sav_cases_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sav_cases_technician_id_fkey"
            columns: ["technician_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sav_cases_tracked_product_id_fkey"
            columns: ["tracked_product_id"]
            isOneToOne: false
            referencedRelation: "tracked_products"
            referencedColumns: ["id"]
          },
        ]
      }
      sav_certificates: {
        Row: {
          certificate_type: string
          content: string
          created_at: string
          created_by: string | null
          id: string
          sav_case_id: string
          shop_id: string
          snapshot: Json | null
          title: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          certificate_type?: string
          content: string
          created_at?: string
          created_by?: string | null
          id?: string
          sav_case_id: string
          shop_id: string
          snapshot?: Json | null
          title?: string | null
          updated_at?: string
        }
        Update: {
          certificate_type?: string
          content?: string
          created_at?: string
          created_by?: string | null
          id?: string
          sav_case_id?: string
          shop_id?: string
          snapshot?: Json | null
          title?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "sav_certificates_sav_case_id_fkey"
            columns: ["sav_case_id"]
            isOneToOne: false
            referencedRelation: "sav_cases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sav_certificates_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      sav_diagnostic_messages: {
        Row: {
          attachments: NonNullable<Json>
          content: string
          created_at: string
          id: string
          role: string
          sav_case_id: string
          shop_id: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          attachments?: NonNullable<Json>
          content: string
          created_at?: string
          id?: string
          role: string
          sav_case_id: string
          shop_id: string
          user_id?: string | null
        }
        Update: {
          attachments?: NonNullable<Json>
          content?: string
          created_at?: string
          id?: string
          role?: string
          sav_case_id?: string
          shop_id?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sav_diagnostic_messages_sav_case_id_fkey"
            columns: ["sav_case_id"]
            isOneToOne: false
            referencedRelation: "sav_cases"
            referencedColumns: ["id"]
          },
        ]
      }
      sav_messages: {
        Row: {
          attachments: Json | null
          created_at: string
          id: string
          message: string
          read_by_client: boolean
          read_by_shop: boolean
          sav_case_id: string
          sender_name: string
          sender_type: string
          shop_id: string
        }
        ComputedFields: never
        Insert: {
          attachments?: Json | null
          created_at?: string
          id?: string
          message: string
          read_by_client?: boolean
          read_by_shop?: boolean
          sav_case_id: string
          sender_name: string
          sender_type: string
          shop_id: string
        }
        Update: {
          attachments?: Json | null
          created_at?: string
          id?: string
          message?: string
          read_by_client?: boolean
          read_by_shop?: boolean
          sav_case_id?: string
          sender_name?: string
          sender_type?: string
          shop_id?: string
        }
        Relationships: []
      }
      sav_parts: {
        Row: {
          attachments: Json | null
          created_at: string
          custom_part_name: string | null
          discount_info: Json | null
          id: string
          part_id: string | null
          purchase_price: number | null
          quantity: number
          sav_case_id: string | null
          time_minutes: number | null
          unit_price: number | null
        }
        ComputedFields: never
        Insert: {
          attachments?: Json | null
          created_at?: string
          custom_part_name?: string | null
          discount_info?: Json | null
          id?: string
          part_id?: string | null
          purchase_price?: number | null
          quantity?: number
          sav_case_id?: string | null
          time_minutes?: number | null
          unit_price?: number | null
        }
        Update: {
          attachments?: Json | null
          created_at?: string
          custom_part_name?: string | null
          discount_info?: Json | null
          id?: string
          part_id?: string | null
          purchase_price?: number | null
          quantity?: number
          sav_case_id?: string | null
          time_minutes?: number | null
          unit_price?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "sav_parts_part_id_fkey"
            columns: ["part_id"]
            isOneToOne: false
            referencedRelation: "parts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sav_parts_sav_case_id_fkey"
            columns: ["sav_case_id"]
            isOneToOne: false
            referencedRelation: "sav_cases"
            referencedColumns: ["id"]
          },
        ]
      }
      sav_provider_assignments: {
        Row: {
          cost: number | null
          created_at: string
          external_ref: string | null
          id: string
          notes: string | null
          provider_id: string
          reason: string | null
          returned_at: string | null
          sav_case_id: string
          sent_at: string
          shop_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cost?: number | null
          created_at?: string
          external_ref?: string | null
          id?: string
          notes?: string | null
          provider_id: string
          reason?: string | null
          returned_at?: string | null
          sav_case_id: string
          sent_at?: string
          shop_id: string
          updated_at?: string
        }
        Update: {
          cost?: number | null
          created_at?: string
          external_ref?: string | null
          id?: string
          notes?: string | null
          provider_id?: string
          reason?: string | null
          returned_at?: string | null
          sav_case_id?: string
          sent_at?: string
          shop_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "sav_provider_assignments_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "shop_sav_providers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sav_provider_assignments_sav_case_id_fkey"
            columns: ["sav_case_id"]
            isOneToOne: false
            referencedRelation: "sav_cases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sav_provider_assignments_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      sav_share_messages: {
        Row: {
          content: string
          created_at: string
          id: string
          read_at: string | null
          sender_name: string | null
          sender_shop_id: string
          sender_user_id: string | null
          share_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          id?: string
          read_at?: string | null
          sender_name?: string | null
          sender_shop_id: string
          sender_user_id?: string | null
          share_id: string
          updated_at?: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          read_at?: string | null
          sender_name?: string | null
          sender_shop_id?: string
          sender_user_id?: string | null
          share_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "sav_share_messages_sender_shop_id_fkey"
            columns: ["sender_shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sav_share_messages_share_id_fkey"
            columns: ["share_id"]
            isOneToOne: false
            referencedRelation: "sav_shares"
            referencedColumns: ["id"]
          },
        ]
      }
      sav_shares: {
        Row: {
          assignment_id: string | null
          created_at: string
          ended_at: string | null
          id: string
          owner_shop_id: string
          partner_shop_id: string
          sav_case_id: string
          started_at: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assignment_id?: string | null
          created_at?: string
          ended_at?: string | null
          id?: string
          owner_shop_id: string
          partner_shop_id: string
          sav_case_id: string
          started_at?: string
          status?: string
          updated_at?: string
        }
        Update: {
          assignment_id?: string | null
          created_at?: string
          ended_at?: string | null
          id?: string
          owner_shop_id?: string
          partner_shop_id?: string
          sav_case_id?: string
          started_at?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "sav_shares_assignment_id_fkey"
            columns: ["assignment_id"]
            isOneToOne: false
            referencedRelation: "sav_provider_assignments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sav_shares_owner_shop_id_fkey"
            columns: ["owner_shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sav_shares_partner_shop_id_fkey"
            columns: ["partner_shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sav_shares_sav_case_id_fkey"
            columns: ["sav_case_id"]
            isOneToOne: false
            referencedRelation: "sav_cases"
            referencedColumns: ["id"]
          },
        ]
      }
      sav_status_history: {
        Row: {
          changed_by: string | null
          created_at: string
          id: string
          notes: string | null
          sav_case_id: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          changed_by?: string | null
          created_at?: string
          id?: string
          notes?: string | null
          sav_case_id?: string | null
          status: string
        }
        Update: {
          changed_by?: string | null
          created_at?: string
          id?: string
          notes?: string | null
          sav_case_id?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "sav_status_history_changed_by_fkey"
            columns: ["changed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sav_status_history_sav_case_id_fkey"
            columns: ["sav_case_id"]
            isOneToOne: false
            referencedRelation: "sav_cases"
            referencedColumns: ["id"]
          },
        ]
      }
      sav_tracking_visits: {
        Row: {
          created_at: string
          id: string
          sav_case_id: string
          tracking_slug: string
          visited_at: string
          visitor_ip: string | null
          visitor_user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          sav_case_id: string
          tracking_slug: string
          visited_at?: string
          visitor_ip?: string | null
          visitor_user_agent?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          sav_case_id?: string
          tracking_slug?: string
          visited_at?: string
          visitor_ip?: string | null
          visitor_user_agent?: string | null
        }
        Relationships: []
      }
      shop_billing_config: {
        Row: {
          created_at: string
          id: string
          labor_billing_enabled: boolean
          labor_hourly_rate: number
          labor_label: string
          labor_mode: string
          prices_include_vat: boolean
          shop_id: string
          updated_at: string
          vat_rate_labor: number
          vat_rate_parts: number
          vat_regime: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          labor_billing_enabled?: boolean
          labor_hourly_rate?: number
          labor_label?: string
          labor_mode?: string
          prices_include_vat?: boolean
          shop_id: string
          updated_at?: string
          vat_rate_labor?: number
          vat_rate_parts?: number
          vat_regime?: string
        }
        Update: {
          created_at?: string
          id?: string
          labor_billing_enabled?: boolean
          labor_hourly_rate?: number
          labor_label?: string
          labor_mode?: string
          prices_include_vat?: boolean
          shop_id?: string
          updated_at?: string
          vat_rate_labor?: number
          vat_rate_parts?: number
          vat_regime?: string
        }
        Relationships: []
      }
      shop_blocked_slots: {
        Row: {
          created_at: string
          end_datetime: string
          id: string
          reason: string | null
          shop_id: string
          start_datetime: string
          technician_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          end_datetime: string
          id?: string
          reason?: string | null
          shop_id: string
          start_datetime: string
          technician_id?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          end_datetime?: string
          id?: string
          reason?: string | null
          shop_id?: string
          start_datetime?: string
          technician_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "shop_blocked_slots_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shop_blocked_slots_technician_id_fkey"
            columns: ["technician_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      shop_onboarding_progress: {
        Row: {
          completed_at: string | null
          created_at: string
          dismissed_until: string | null
          shop_id: string
          steps_seen: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string
          dismissed_until?: string | null
          shop_id: string
          steps_seen?: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          dismissed_until?: string | null
          shop_id?: string
          steps_seen?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "shop_onboarding_progress_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: true
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      shop_role_permissions: {
        Row: {
          created_at: string | null
          id: string
          permissions: NonNullable<Json>
          role: string
          shop_id: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          permissions?: NonNullable<Json>
          role: string
          shop_id: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          permissions?: NonNullable<Json>
          role?: string
          shop_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "shop_role_permissions_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      shop_sav_providers: {
        Row: {
          address: string | null
          avg_delay_days: number | null
          color: string
          contact_name: string | null
          created_at: string
          display_order: number
          email: string | null
          id: string
          is_active: boolean
          linked_at: string | null
          linked_shop_id: string | null
          name: string
          notes: string | null
          phone: string | null
          shop_id: string
          show_in_sidebar: boolean
          specialties: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          avg_delay_days?: number | null
          color?: string
          contact_name?: string | null
          created_at?: string
          display_order?: number
          email?: string | null
          id?: string
          is_active?: boolean
          linked_at?: string | null
          linked_shop_id?: string | null
          name: string
          notes?: string | null
          phone?: string | null
          shop_id: string
          show_in_sidebar?: boolean
          specialties?: string | null
          updated_at?: string
        }
        Update: {
          address?: string | null
          avg_delay_days?: number | null
          color?: string
          contact_name?: string | null
          created_at?: string
          display_order?: number
          email?: string | null
          id?: string
          is_active?: boolean
          linked_at?: string | null
          linked_shop_id?: string | null
          name?: string
          notes?: string | null
          phone?: string | null
          shop_id?: string
          show_in_sidebar?: boolean
          specialties?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "shop_sav_providers_linked_shop_id_fkey"
            columns: ["linked_shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shop_sav_providers_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      shop_sav_statuses: {
        Row: {
          created_at: string
          display_order: number
          id: string
          include_in_metrics: boolean
          is_active: boolean
          is_default: boolean
          is_final_status: boolean
          pause_timer: boolean
          shop_id: string
          show_in_sidebar: boolean
          status_color: string | null
          status_key: string
          status_label: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_order?: number
          id?: string
          include_in_metrics?: boolean
          is_active?: boolean
          is_default?: boolean
          is_final_status?: boolean
          pause_timer?: boolean
          shop_id: string
          show_in_sidebar?: boolean
          status_color?: string | null
          status_key: string
          status_label: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          display_order?: number
          id?: string
          include_in_metrics?: boolean
          is_active?: boolean
          is_default?: boolean
          is_final_status?: boolean
          pause_timer?: boolean
          shop_id?: string
          show_in_sidebar?: boolean
          status_color?: string | null
          status_key?: string
          status_label?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "shop_sav_statuses_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      shop_sav_types: {
        Row: {
          alert_days: number | null
          created_at: string
          display_order: number
          enable_restitution_pdf: boolean
          exclude_from_stats: boolean
          exclude_purchase_costs: boolean
          exclude_sales_revenue: boolean
          id: string
          is_active: boolean
          is_default: boolean
          loaner_enabled: boolean
          max_processing_days: number | null
          pause_timer: boolean
          require_unlock_pattern: boolean
          shop_id: string
          show_customer_info: boolean
          show_in_sidebar: boolean
          show_satisfaction_survey: boolean
          type_color: string | null
          type_key: string
          type_label: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          alert_days?: number | null
          created_at?: string
          display_order?: number
          enable_restitution_pdf?: boolean
          exclude_from_stats?: boolean
          exclude_purchase_costs?: boolean
          exclude_sales_revenue?: boolean
          id?: string
          is_active?: boolean
          is_default?: boolean
          loaner_enabled?: boolean
          max_processing_days?: number | null
          pause_timer?: boolean
          require_unlock_pattern?: boolean
          shop_id: string
          show_customer_info?: boolean
          show_in_sidebar?: boolean
          show_satisfaction_survey?: boolean
          type_color?: string | null
          type_key: string
          type_label: string
          updated_at?: string
        }
        Update: {
          alert_days?: number | null
          created_at?: string
          display_order?: number
          enable_restitution_pdf?: boolean
          exclude_from_stats?: boolean
          exclude_purchase_costs?: boolean
          exclude_sales_revenue?: boolean
          id?: string
          is_active?: boolean
          is_default?: boolean
          loaner_enabled?: boolean
          max_processing_days?: number | null
          pause_timer?: boolean
          require_unlock_pattern?: boolean
          shop_id?: string
          show_customer_info?: boolean
          show_in_sidebar?: boolean
          show_satisfaction_survey?: boolean
          type_color?: string | null
          type_key?: string
          type_label?: string
          updated_at?: string
        }
        Relationships: []
      }
      shop_seo_config: {
        Row: {
          accepts_reservations: boolean | null
          bing_site_verification: string | null
          business_hours: Json | null
          business_type: string | null
          canonical_domain: string | null
          created_at: string
          default_alt_text_pattern: string | null
          default_description: string | null
          default_keywords: string[] | null
          default_title: string | null
          facebook_domain_verification: string | null
          favicon_url: string | null
          force_https: boolean | null
          google_analytics_id: string | null
          google_site_verification: string | null
          google_tag_manager_id: string | null
          id: string
          languages_supported: string[] | null
          lazy_loading_enabled: boolean | null
          local_business_hours: Json | null
          og_description: string | null
          og_image_url: string | null
          og_title: string | null
          og_type: string | null
          price_range: string | null
          robots_txt: string | null
          service_areas: string[] | null
          shop_id: string
          sitemap_enabled: boolean | null
          twitter_card_type: string | null
          twitter_description: string | null
          twitter_image_url: string | null
          twitter_title: string | null
          updated_at: string
          webp_images_enabled: boolean | null
        }
        ComputedFields: never
        Insert: {
          accepts_reservations?: boolean | null
          bing_site_verification?: string | null
          business_hours?: Json | null
          business_type?: string | null
          canonical_domain?: string | null
          created_at?: string
          default_alt_text_pattern?: string | null
          default_description?: string | null
          default_keywords?: string[] | null
          default_title?: string | null
          facebook_domain_verification?: string | null
          favicon_url?: string | null
          force_https?: boolean | null
          google_analytics_id?: string | null
          google_site_verification?: string | null
          google_tag_manager_id?: string | null
          id?: string
          languages_supported?: string[] | null
          lazy_loading_enabled?: boolean | null
          local_business_hours?: Json | null
          og_description?: string | null
          og_image_url?: string | null
          og_title?: string | null
          og_type?: string | null
          price_range?: string | null
          robots_txt?: string | null
          service_areas?: string[] | null
          shop_id: string
          sitemap_enabled?: boolean | null
          twitter_card_type?: string | null
          twitter_description?: string | null
          twitter_image_url?: string | null
          twitter_title?: string | null
          updated_at?: string
          webp_images_enabled?: boolean | null
        }
        Update: {
          accepts_reservations?: boolean | null
          bing_site_verification?: string | null
          business_hours?: Json | null
          business_type?: string | null
          canonical_domain?: string | null
          created_at?: string
          default_alt_text_pattern?: string | null
          default_description?: string | null
          default_keywords?: string[] | null
          default_title?: string | null
          facebook_domain_verification?: string | null
          favicon_url?: string | null
          force_https?: boolean | null
          google_analytics_id?: string | null
          google_site_verification?: string | null
          google_tag_manager_id?: string | null
          id?: string
          languages_supported?: string[] | null
          lazy_loading_enabled?: boolean | null
          local_business_hours?: Json | null
          og_description?: string | null
          og_image_url?: string | null
          og_title?: string | null
          og_type?: string | null
          price_range?: string | null
          robots_txt?: string | null
          service_areas?: string[] | null
          shop_id?: string
          sitemap_enabled?: boolean | null
          twitter_card_type?: string | null
          twitter_description?: string | null
          twitter_image_url?: string | null
          twitter_title?: string | null
          updated_at?: string
          webp_images_enabled?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "shop_seo_config_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      shop_services: {
        Row: {
          category: string
          created_at: string
          description: string | null
          display_order: number
          duration_minutes: number
          id: string
          name: string
          price: number
          shop_id: string
          updated_at: string
          visible: boolean
        }
        ComputedFields: never
        Insert: {
          category: string
          created_at?: string
          description?: string | null
          display_order?: number
          duration_minutes?: number
          id?: string
          name: string
          price?: number
          shop_id: string
          updated_at?: string
          visible?: boolean
        }
        Update: {
          category?: string
          created_at?: string
          description?: string | null
          display_order?: number
          duration_minutes?: number
          id?: string
          name?: string
          price?: number
          shop_id?: string
          updated_at?: string
          visible?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "shop_services_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      shop_statistics_config: {
        Row: {
          created_at: string
          id: string
          modules_config: NonNullable<Json>
          shop_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          modules_config?: NonNullable<Json>
          shop_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          modules_config?: NonNullable<Json>
          shop_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      shop_website_config: {
        Row: {
          about: string | null
          buyback_auto_accept: boolean
          buyback_categories: string[]
          buyback_enabled: boolean
          buyback_intro: string | null
          created_at: string
          enabled: boolean
          hero_image_url: string | null
          id: string
          opening_hours: NonNullable<Json>
          shop_id: string
          show_reviews: boolean
          show_services: boolean
          social_links: NonNullable<Json>
          tagline: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          about?: string | null
          buyback_auto_accept?: boolean
          buyback_categories?: string[]
          buyback_enabled?: boolean
          buyback_intro?: string | null
          created_at?: string
          enabled?: boolean
          hero_image_url?: string | null
          id?: string
          opening_hours?: NonNullable<Json>
          shop_id: string
          show_reviews?: boolean
          show_services?: boolean
          social_links?: NonNullable<Json>
          tagline?: string | null
          updated_at?: string
        }
        Update: {
          about?: string | null
          buyback_auto_accept?: boolean
          buyback_categories?: string[]
          buyback_enabled?: boolean
          buyback_intro?: string | null
          created_at?: string
          enabled?: boolean
          hero_image_url?: string | null
          id?: string
          opening_hours?: NonNullable<Json>
          shop_id?: string
          show_reviews?: boolean
          show_services?: boolean
          social_links?: NonNullable<Json>
          tagline?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "shop_website_config_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: true
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      shop_website_photos: {
        Row: {
          caption: string | null
          created_at: string
          display_order: number
          id: string
          shop_id: string
          updated_at: string
          url: string
        }
        ComputedFields: never
        Insert: {
          caption?: string | null
          created_at?: string
          display_order?: number
          id?: string
          shop_id: string
          updated_at?: string
          url: string
        }
        Update: {
          caption?: string | null
          created_at?: string
          display_order?: number
          id?: string
          shop_id?: string
          updated_at?: string
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "shop_website_photos_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      shop_working_hours: {
        Row: {
          break_end: string | null
          break_start: string | null
          created_at: string
          day_of_week: number
          end_time: string
          id: string
          is_open: boolean
          shop_id: string
          start_time: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          break_end?: string | null
          break_start?: string | null
          created_at?: string
          day_of_week: number
          end_time?: string
          id?: string
          is_open?: boolean
          shop_id: string
          start_time?: string
          updated_at?: string
        }
        Update: {
          break_end?: string | null
          break_start?: string | null
          created_at?: string
          day_of_week?: number
          end_time?: string
          id?: string
          is_open?: boolean
          shop_id?: string
          start_time?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "shop_working_hours_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      shops: {
        Row: {
          active_sav_count: number | null
          activity_type: string | null
          address: string | null
          admin_added_sms_credits: number | null
          ai_market_prices_enabled: boolean | null
          ai_modules_config: Json | null
          auto_review_enabled: boolean
          collect_technician_initials: boolean
          created_at: string
          custom_notification_sound_url: string | null
          custom_review_chat_message: string | null
          custom_review_sms_message: string | null
          custom_sav_limit: number | null
          custom_sms_limit: number | null
          custom_status_sms_message: string | null
          demo_mode: boolean
          demo_started_at: string | null
          email: string | null
          forced_features: Json | null
          hide_empty_sav_providers: boolean
          hide_empty_sav_types: boolean | null
          id: string
          inactivity_policy_acknowledged_at: string | null
          inactivity_warning_sent_at: string | null
          invite_code: string | null
          last_monthly_reset: string | null
          logo_url: string | null
          menu_chats_visible: boolean | null
          menu_customers_visible: boolean | null
          menu_dashboard_visible: boolean | null
          menu_orders_visible: boolean | null
          menu_parts_visible: boolean | null
          menu_quotes_visible: boolean | null
          menu_sav_visible: boolean | null
          menu_statistics_visible: boolean | null
          monthly_sav_count: number | null
          monthly_sms_used: number | null
          name: string
          partner_code: string | null
          partner_directory_opt_in: boolean
          phone: string | null
          purchased_sms_credits: number | null
          review_link: string | null
          sav_delay_alerts_enabled: boolean | null
          sav_warning_enabled: boolean | null
          scheduled_deletion_at: string | null
          sidebar_late_sav_visible: boolean | null
          sidebar_nav_visible: boolean | null
          sidebar_sav_statuses_visible: boolean | null
          sidebar_sav_types_visible: boolean | null
          slug: string | null
          sms_alert_enabled: boolean | null
          sms_alert_threshold: number | null
          sms_credits_allocated: number | null
          sms_credits_used: number | null
          subscription_end: string | null
          subscription_forced: boolean | null
          subscription_menu_visible: boolean
          subscription_plan_id: string | null
          subscription_tier: string | null
          updated_at: string
          website_description: string | null
          website_enabled: boolean | null
          website_title: string | null
        }
        ComputedFields: never
        Insert: {
          active_sav_count?: number | null
          activity_type?: string | null
          address?: string | null
          admin_added_sms_credits?: number | null
          ai_market_prices_enabled?: boolean | null
          ai_modules_config?: Json | null
          auto_review_enabled?: boolean
          collect_technician_initials?: boolean
          created_at?: string
          custom_notification_sound_url?: string | null
          custom_review_chat_message?: string | null
          custom_review_sms_message?: string | null
          custom_sav_limit?: number | null
          custom_sms_limit?: number | null
          custom_status_sms_message?: string | null
          demo_mode?: boolean
          demo_started_at?: string | null
          email?: string | null
          forced_features?: Json | null
          hide_empty_sav_providers?: boolean
          hide_empty_sav_types?: boolean | null
          id?: string
          inactivity_policy_acknowledged_at?: string | null
          inactivity_warning_sent_at?: string | null
          invite_code?: string | null
          last_monthly_reset?: string | null
          logo_url?: string | null
          menu_chats_visible?: boolean | null
          menu_customers_visible?: boolean | null
          menu_dashboard_visible?: boolean | null
          menu_orders_visible?: boolean | null
          menu_parts_visible?: boolean | null
          menu_quotes_visible?: boolean | null
          menu_sav_visible?: boolean | null
          menu_statistics_visible?: boolean | null
          monthly_sav_count?: number | null
          monthly_sms_used?: number | null
          name: string
          partner_code?: string | null
          partner_directory_opt_in?: boolean
          phone?: string | null
          purchased_sms_credits?: number | null
          review_link?: string | null
          sav_delay_alerts_enabled?: boolean | null
          sav_warning_enabled?: boolean | null
          scheduled_deletion_at?: string | null
          sidebar_late_sav_visible?: boolean | null
          sidebar_nav_visible?: boolean | null
          sidebar_sav_statuses_visible?: boolean | null
          sidebar_sav_types_visible?: boolean | null
          slug?: string | null
          sms_alert_enabled?: boolean | null
          sms_alert_threshold?: number | null
          sms_credits_allocated?: number | null
          sms_credits_used?: number | null
          subscription_end?: string | null
          subscription_forced?: boolean | null
          subscription_menu_visible?: boolean
          subscription_plan_id?: string | null
          subscription_tier?: string | null
          updated_at?: string
          website_description?: string | null
          website_enabled?: boolean | null
          website_title?: string | null
        }
        Update: {
          active_sav_count?: number | null
          activity_type?: string | null
          address?: string | null
          admin_added_sms_credits?: number | null
          ai_market_prices_enabled?: boolean | null
          ai_modules_config?: Json | null
          auto_review_enabled?: boolean
          collect_technician_initials?: boolean
          created_at?: string
          custom_notification_sound_url?: string | null
          custom_review_chat_message?: string | null
          custom_review_sms_message?: string | null
          custom_sav_limit?: number | null
          custom_sms_limit?: number | null
          custom_status_sms_message?: string | null
          demo_mode?: boolean
          demo_started_at?: string | null
          email?: string | null
          forced_features?: Json | null
          hide_empty_sav_providers?: boolean
          hide_empty_sav_types?: boolean | null
          id?: string
          inactivity_policy_acknowledged_at?: string | null
          inactivity_warning_sent_at?: string | null
          invite_code?: string | null
          last_monthly_reset?: string | null
          logo_url?: string | null
          menu_chats_visible?: boolean | null
          menu_customers_visible?: boolean | null
          menu_dashboard_visible?: boolean | null
          menu_orders_visible?: boolean | null
          menu_parts_visible?: boolean | null
          menu_quotes_visible?: boolean | null
          menu_sav_visible?: boolean | null
          menu_statistics_visible?: boolean | null
          monthly_sav_count?: number | null
          monthly_sms_used?: number | null
          name?: string
          partner_code?: string | null
          partner_directory_opt_in?: boolean
          phone?: string | null
          purchased_sms_credits?: number | null
          review_link?: string | null
          sav_delay_alerts_enabled?: boolean | null
          sav_warning_enabled?: boolean | null
          scheduled_deletion_at?: string | null
          sidebar_late_sav_visible?: boolean | null
          sidebar_nav_visible?: boolean | null
          sidebar_sav_statuses_visible?: boolean | null
          sidebar_sav_types_visible?: boolean | null
          slug?: string | null
          sms_alert_enabled?: boolean | null
          sms_alert_threshold?: number | null
          sms_credits_allocated?: number | null
          sms_credits_used?: number | null
          subscription_end?: string | null
          subscription_forced?: boolean | null
          subscription_menu_visible?: boolean
          subscription_plan_id?: string | null
          subscription_tier?: string | null
          updated_at?: string
          website_description?: string | null
          website_enabled?: boolean | null
          website_title?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "shops_subscription_plan_id_fkey"
            columns: ["subscription_plan_id"]
            isOneToOne: false
            referencedRelation: "subscription_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      sms_history: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          message: string
          record_id: string | null
          shop_id: string
          status: string
          to_number: string
          twilio_sid: string | null
          type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          message: string
          record_id?: string | null
          shop_id: string
          status?: string
          to_number: string
          twilio_sid?: string | null
          type: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          message?: string
          record_id?: string | null
          shop_id?: string
          status?: string
          to_number?: string
          twilio_sid?: string | null
          type?: string
          updated_at?: string
        }
        Relationships: []
      }
      sms_invoices: {
        Row: {
          amount_cents: number
          created_at: string
          currency: string
          id: string
          invoice_data: Json | null
          invoice_number: string
          notification_sent: boolean | null
          notification_sent_at: string | null
          package_id: string
          paid_at: string | null
          pdf_url: string | null
          shop_id: string
          sms_count: number
          status: string
          stripe_payment_intent_id: string | null
          total_ht_cents: number | null
          total_ttc_cents: number | null
          updated_at: string
          vat_amount_cents: number | null
          vat_rate: number | null
        }
        ComputedFields: never
        Insert: {
          amount_cents: number
          created_at?: string
          currency?: string
          id?: string
          invoice_data?: Json | null
          invoice_number: string
          notification_sent?: boolean | null
          notification_sent_at?: string | null
          package_id: string
          paid_at?: string | null
          pdf_url?: string | null
          shop_id: string
          sms_count: number
          status?: string
          stripe_payment_intent_id?: string | null
          total_ht_cents?: number | null
          total_ttc_cents?: number | null
          updated_at?: string
          vat_amount_cents?: number | null
          vat_rate?: number | null
        }
        Update: {
          amount_cents?: number
          created_at?: string
          currency?: string
          id?: string
          invoice_data?: Json | null
          invoice_number?: string
          notification_sent?: boolean | null
          notification_sent_at?: string | null
          package_id?: string
          paid_at?: string | null
          pdf_url?: string | null
          shop_id?: string
          sms_count?: number
          status?: string
          stripe_payment_intent_id?: string | null
          total_ht_cents?: number | null
          total_ttc_cents?: number | null
          updated_at?: string
          vat_amount_cents?: number | null
          vat_rate?: number | null
        }
        Relationships: []
      }
      sms_package_purchases: {
        Row: {
          created_at: string
          id: string
          package_id: string
          price_paid_cents: number
          processed_at: string | null
          shop_id: string
          sms_count: number
          status: string
          stripe_payment_intent_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          package_id: string
          price_paid_cents: number
          processed_at?: string | null
          shop_id: string
          sms_count: number
          status?: string
          stripe_payment_intent_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          package_id?: string
          price_paid_cents?: number
          processed_at?: string | null
          shop_id?: string
          sms_count?: number
          status?: string
          stripe_payment_intent_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sms_package_purchases_package_id_fkey"
            columns: ["package_id"]
            isOneToOne: false
            referencedRelation: "sms_packages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sms_package_purchases_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      sms_packages: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          name: string
          price_cents: number
          sms_count: number
          stripe_price_id: string | null
          subscription_tier: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
          price_cents: number
          sms_count: number
          stripe_price_id?: string | null
          subscription_tier: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          price_cents?: number
          sms_count?: number
          stripe_price_id?: string | null
          subscription_tier?: string
          updated_at?: string
        }
        Relationships: []
      }
      storage_zones: {
        Row: {
          code: string
          color: string
          created_at: string
          description: string | null
          id: string
          name: string
          parent_id: string | null
          shop_id: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          code: string
          color?: string
          created_at?: string
          description?: string | null
          id?: string
          name: string
          parent_id?: string | null
          shop_id: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          code?: string
          color?: string
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          parent_id?: string | null
          shop_id?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "storage_zones_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "storage_zones"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "storage_zones_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      subscribers: {
        Row: {
          active_sav_count: number | null
          created_at: string
          email: string
          id: string
          sms_credits_used: number | null
          stripe_customer_id: string | null
          subscribed: boolean
          subscription_end: string | null
          subscription_tier: string | null
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          active_sav_count?: number | null
          created_at?: string
          email: string
          id?: string
          sms_credits_used?: number | null
          stripe_customer_id?: string | null
          subscribed?: boolean
          subscription_end?: string | null
          subscription_tier?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          active_sav_count?: number | null
          created_at?: string
          email?: string
          id?: string
          sms_credits_used?: number | null
          stripe_customer_id?: string | null
          subscribed?: boolean
          subscription_end?: string | null
          subscription_tier?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      subscription_invoices: {
        Row: {
          amount_cents: number
          created_at: string
          currency: string
          due_date: string | null
          id: string
          invoice_data: Json | null
          invoice_number: string
          notification_sent: boolean | null
          notification_sent_at: string | null
          paid_at: string | null
          pdf_url: string | null
          period_end: string
          period_start: string
          shop_id: string
          status: string
          stripe_invoice_id: string | null
          total_ht_cents: number | null
          total_ttc_cents: number | null
          updated_at: string
          vat_amount_cents: number | null
          vat_rate: number | null
        }
        ComputedFields: never
        Insert: {
          amount_cents: number
          created_at?: string
          currency?: string
          due_date?: string | null
          id?: string
          invoice_data?: Json | null
          invoice_number: string
          notification_sent?: boolean | null
          notification_sent_at?: string | null
          paid_at?: string | null
          pdf_url?: string | null
          period_end: string
          period_start: string
          shop_id: string
          status?: string
          stripe_invoice_id?: string | null
          total_ht_cents?: number | null
          total_ttc_cents?: number | null
          updated_at?: string
          vat_amount_cents?: number | null
          vat_rate?: number | null
        }
        Update: {
          amount_cents?: number
          created_at?: string
          currency?: string
          due_date?: string | null
          id?: string
          invoice_data?: Json | null
          invoice_number?: string
          notification_sent?: boolean | null
          notification_sent_at?: string | null
          paid_at?: string | null
          pdf_url?: string | null
          period_end?: string
          period_start?: string
          shop_id?: string
          status?: string
          stripe_invoice_id?: string | null
          total_ht_cents?: number | null
          total_ttc_cents?: number | null
          updated_at?: string
          vat_amount_cents?: number | null
          vat_rate?: number | null
        }
        Relationships: []
      }
      subscription_plans: {
        Row: {
          billing_interval: string
          contact_only: boolean
          created_at: string
          description: string | null
          features: Json | null
          id: string
          is_active: boolean
          menu_config: Json | null
          monthly_price: number
          name: string
          sav_limit: number | null
          sms_limit: number
          storage_limit_gb: number
          stripe_price_id: string | null
          tier_key: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          billing_interval?: string
          contact_only?: boolean
          created_at?: string
          description?: string | null
          features?: Json | null
          id?: string
          is_active?: boolean
          menu_config?: Json | null
          monthly_price?: number
          name: string
          sav_limit?: number | null
          sms_limit?: number
          storage_limit_gb?: number
          stripe_price_id?: string | null
          tier_key?: string | null
          updated_at?: string
        }
        Update: {
          billing_interval?: string
          contact_only?: boolean
          created_at?: string
          description?: string | null
          features?: Json | null
          id?: string
          is_active?: boolean
          menu_config?: Json | null
          monthly_price?: number
          name?: string
          sav_limit?: number | null
          sms_limit?: number
          storage_limit_gb?: number
          stripe_price_id?: string | null
          tier_key?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      suppliers: {
        Row: {
          address: string | null
          contact_name: string | null
          created_at: string
          email: string | null
          id: string
          is_active: boolean
          is_demo: boolean
          name: string
          notes: string | null
          phone: string | null
          shop_id: string
          updated_at: string
          website: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          contact_name?: string | null
          created_at?: string
          email?: string | null
          id?: string
          is_active?: boolean
          is_demo?: boolean
          name: string
          notes?: string | null
          phone?: string | null
          shop_id: string
          updated_at?: string
          website?: string | null
        }
        Update: {
          address?: string | null
          contact_name?: string | null
          created_at?: string
          email?: string | null
          id?: string
          is_active?: boolean
          is_demo?: boolean
          name?: string
          notes?: string | null
          phone?: string | null
          shop_id?: string
          updated_at?: string
          website?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "suppliers_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      support_messages: {
        Row: {
          created_at: string
          id: string
          message: string
          read_by_admin: boolean
          read_by_shop: boolean
          sender_id: string
          sender_type: string
          ticket_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          message: string
          read_by_admin?: boolean
          read_by_shop?: boolean
          sender_id: string
          sender_type: string
          ticket_id: string
        }
        Update: {
          created_at?: string
          id?: string
          message?: string
          read_by_admin?: boolean
          read_by_shop?: boolean
          sender_id?: string
          sender_type?: string
          ticket_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_messages_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "support_tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      support_tickets: {
        Row: {
          assigned_to: string | null
          created_at: string
          created_by: string
          description: string
          id: string
          priority: string
          resolved_at: string | null
          shop_id: string
          status: string
          subject: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assigned_to?: string | null
          created_at?: string
          created_by: string
          description: string
          id?: string
          priority?: string
          resolved_at?: string | null
          shop_id: string
          status?: string
          subject: string
          updated_at?: string
        }
        Update: {
          assigned_to?: string | null
          created_at?: string
          created_by?: string
          description?: string
          id?: string
          priority?: string
          resolved_at?: string | null
          shop_id?: string
          status?: string
          subject?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_tickets_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      system_alerts: {
        Row: {
          alert_type: string
          check_frequency_hours: number | null
          created_at: string
          id: string
          is_enabled: boolean
          last_alert_sent_at: string | null
          last_check_at: string | null
          name: string
          sms_message_1: string | null
          sms_message_2: string | null
          sms_message_3: string | null
          threshold_value: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          alert_type: string
          check_frequency_hours?: number | null
          created_at?: string
          id?: string
          is_enabled?: boolean
          last_alert_sent_at?: string | null
          last_check_at?: string | null
          name: string
          sms_message_1?: string | null
          sms_message_2?: string | null
          sms_message_3?: string | null
          threshold_value?: number | null
          updated_at?: string
        }
        Update: {
          alert_type?: string
          check_frequency_hours?: number | null
          created_at?: string
          id?: string
          is_enabled?: boolean
          last_alert_sent_at?: string | null
          last_check_at?: string | null
          name?: string
          sms_message_1?: string | null
          sms_message_2?: string | null
          sms_message_3?: string | null
          threshold_value?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      tracked_products: {
        Row: {
          created_at: string
          device_brand: string | null
          device_imei: string | null
          device_model: string | null
          first_seen_at: string
          id: string
          last_customer_id: string | null
          last_seen_at: string
          notes: string | null
          sav_count: number
          shop_id: string
          sku: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          device_brand?: string | null
          device_imei?: string | null
          device_model?: string | null
          first_seen_at?: string
          id?: string
          last_customer_id?: string | null
          last_seen_at?: string
          notes?: string | null
          sav_count?: number
          shop_id: string
          sku?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          device_brand?: string | null
          device_imei?: string | null
          device_model?: string | null
          first_seen_at?: string
          id?: string
          last_customer_id?: string | null
          last_seen_at?: string
          notes?: string | null
          sav_count?: number
          shop_id?: string
          sku?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "tracked_products_last_customer_id_fkey"
            columns: ["last_customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tracked_products_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      twilio_alert_config: {
        Row: {
          alert_phone: string
          created_at: string
          id: string
          is_active: boolean
          threshold_sms: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          alert_phone: string
          created_at?: string
          id?: string
          is_active?: boolean
          threshold_sms?: number
          updated_at?: string
        }
        Update: {
          alert_phone?: string
          created_at?: string
          id?: string
          is_active?: boolean
          threshold_sms?: number
          updated_at?: string
        }
        Relationships: []
      }
      usage_click_events: {
        Row: {
          created_at: string
          device: string | null
          element_label: string | null
          id: string
          path: string
          shop_id: string | null
          user_id: string | null
          viewport_h: number | null
          viewport_w: number | null
          x_pct: number
          y_pct: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          device?: string | null
          element_label?: string | null
          id?: string
          path: string
          shop_id?: string | null
          user_id?: string | null
          viewport_h?: number | null
          viewport_w?: number | null
          x_pct: number
          y_pct: number
        }
        Update: {
          created_at?: string
          device?: string | null
          element_label?: string | null
          id?: string
          path?: string
          shop_id?: string | null
          user_id?: string | null
          viewport_h?: number | null
          viewport_w?: number | null
          x_pct?: number
          y_pct?: number
        }
        Relationships: []
      }
      usage_page_views: {
        Row: {
          created_at: string
          device: string | null
          duration_ms: number
          id: string
          path: string
          role: string | null
          session_id: string | null
          shop_id: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          device?: string | null
          duration_ms?: number
          id?: string
          path: string
          role?: string | null
          session_id?: string | null
          shop_id?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          device?: string | null
          duration_ms?: number
          id?: string
          path?: string
          role?: string | null
          session_id?: string | null
          shop_id?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      user_mfa_backup_codes: {
        Row: {
          code_hash: string
          created_at: string
          id: string
          used_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          code_hash: string
          created_at?: string
          id?: string
          used_at?: string | null
          user_id: string
        }
        Update: {
          code_hash?: string
          created_at?: string
          id?: string
          used_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_preferences: {
        Row: {
          created_at: string
          preferences: NonNullable<Json>
          shop_id: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          preferences?: NonNullable<Json>
          shop_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          preferences?: NonNullable<Json>
          shop_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_preferences_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      widget_configurations: {
        Row: {
          created_at: string | null
          id: string
          sav_statuses_filter: string[] | null
          sav_types_filter: string[] | null
          shop_id: string
          temporality: string | null
          updated_at: string | null
          widget_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          sav_statuses_filter?: string[] | null
          sav_types_filter?: string[] | null
          shop_id: string
          temporality?: string | null
          updated_at?: string | null
          widget_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          sav_statuses_filter?: string[] | null
          sav_types_filter?: string[] | null
          shop_id?: string
          temporality?: string | null
          updated_at?: string | null
          widget_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "widget_configurations_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      acknowledge_shop_inactivity_policy: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      admin_add_sms_credits: {
        Args: { p_amount: number; p_shop_id: string }
        Returns: Json
      }
      admin_remove_sms_credits: {
        Args: { p_amount: number; p_shop_id: string }
        Returns: Json
      }
      admin_reset_all_monthly_sms: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      admin_reset_shop_monthly_sms: {
        Args: { p_shop_id: string }
        Returns: undefined
      }
      apply_inventory_session: {
        Args: { _session_id: string }
        Returns: {
          blocked_reserved_rows: number
          missing_rows: number
          updated_rows: number
        }[]
      }
      audit_part_reservations: {
        Args: { p_shop_id: string }
        Returns: {
          expected_reserved: number
          ghost_units: number
          name: string
          open_sav_count: number
          open_savs: Json
          part_id: string
          quantity: number
          reference: string
          reserved_quantity: number
          sku: string
        }[]
      }
      begin_inventory_session: {
        Args: {
          _category_ids?: string[]
          _include_no_zone?: boolean
          _mode?: string
          _name: string
          _notes?: string
          _zone_ids?: string[]
        }
        Returns: string
      }
      buyback_attach_user: { Args: { p_bc_id: string }; Returns: undefined }
      buyback_link_shop_customer: {
        Args: { p_buyback_customer_id: string; p_shop_id: string }
        Returns: string
      }
      buyback_normalize_phone: { Args: { p_phone: string }; Returns: string }
      buyback_upsert_customer:
        | {
            Args: {
              p_city: string
              p_email: string
              p_name: string
              p_phone: string
              p_postal_code: string
            }
            Returns: string
          }
        | {
            Args: {
              p_city: string
              p_email: string
              p_marketing_consent?: boolean
              p_name: string
              p_phone: string
              p_postal_code: string
            }
            Returns: string
          }
      calculate_shop_storage_usage: {
        Args: { p_shop_id: string }
        Returns: number
      }
      check_subscription_limits: { Args: { p_shop_id: string }; Returns: Json }
      check_subscription_limits_v2: {
        Args: { p_action?: string; p_shop_id: string }
        Returns: Json
      }
      check_subscription_limits_v3: {
        Args: { p_action?: string; p_shop_id: string }
        Returns: Json
      }
      close_buyback_round: { Args: { p_request_id: string }; Returns: number }
      create_profile_only: {
        Args: {
          p_email: string
          p_first_name: string
          p_last_name: string
          p_phone: string
          p_role: Database["public"]["Enums"]["user_role"]
          p_shop_id: string
        }
        Returns: string
      }
      create_real_user_for_shop: {
        Args: {
          p_email: string
          p_first_name: string
          p_last_name: string
          p_password: string
          p_phone: string
          p_role: Database["public"]["Enums"]["user_role"]
          p_shop_id: string
        }
        Returns: string
      }
      create_user_for_shop: {
        Args: {
          p_email: string
          p_first_name: string
          p_last_name: string
          p_password: string
          p_phone: string
          p_role: Database["public"]["Enums"]["user_role"]
          p_shop_id: string
        }
        Returns: string
      }
      create_user_with_profile: {
        Args: {
          p_email: string
          p_first_name: string
          p_last_name: string
          p_password: string
          p_phone: string
          p_role: Database["public"]["Enums"]["user_role"]
          p_shop_id: string
        }
        Returns: string
      }
      decline_buyback_request: {
        Args: { p_reason?: string; p_request_id: string }
        Returns: Json
      }
      delete_client_tracking_message: {
        Args: {
          p_message_id: string
          p_sender_name: string
          p_tracking_slug: string
        }
        Returns: string
      }
      delete_my_buyback_account: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      ensure_super_admin_profile: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      execute_custom_widget_query: {
        Args: {
          param2?: string
          param3?: string
          param4?: string
          param5?: string
          query_text: string
          shop_id_param: string
        }
        Returns: Json
      }
      exit_demo_mode: {
        Args: { _keep_parts?: boolean; _keep_suppliers?: boolean }
        Returns: Json
      }
      find_or_create_tracked_product: {
        Args: {
          p_brand: string
          p_customer_id: string
          p_imei: string
          p_model: string
          p_shop_id: string
          p_sku: string
        }
        Returns: string
      }
      fx_norm: { Args: { _t: string }; Returns: string }
      generate_case_number: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      generate_invite_code: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      generate_invoice_number: {
        Args: { invoice_type: string }
        Returns: string
      }
      generate_partner_code: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      generate_quote_number: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      generate_satisfaction_token: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      generate_shop_slug: { Args: { shop_name: string }; Returns: string }
      generate_tracking_slug: {
        Args: { customer_name: string }
        Returns: string
      }
      get_activation_funnel: {
        Args: Record<PropertyKey, never>
        Returns: {
          created_at: string
          customers: number
          last_sign_in_at: string
          owner_email: string
          quotes: number
          returned_d1: boolean
          returned_d7: boolean
          savs: number
          shop_id: string
          shop_name: string
          sms: number
          subscribed: boolean
          tier: string
        }[]
      }
      get_all_shops_storage_usage: {
        Args: Record<PropertyKey, never>
        Returns: {
          shop_id: string
          shop_name: string
          storage_bytes: number
          storage_gb: number
        }[]
      }
      get_appointment_by_token: { Args: { _token: string }; Returns: Json }
      get_available_stock: { Args: { part_id: string }; Returns: number }
      get_buyback_customer_history: { Args: { p_token: string }; Returns: Json }
      get_buyback_request_by_token: { Args: { p_token: string }; Returns: Json }
      get_buyback_shops: {
        Args: { p_category?: string; p_search?: string }
        Returns: {
          categories: string[]
          city: string
          logo_url: string
          name: string
          postal_code: string
          shop_id: string
          slug: string
        }[]
      }
      get_current_user_role: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      get_current_user_shop_id: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      get_default_free_plan_id: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      get_my_buyback_account: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      get_network_buyback_requests: {
        Args: Record<PropertyKey, never>
        Returns: {
          answers: Json
          brand: string
          category: string
          created_at: string
          customer_city: string
          customer_postal_code: string
          id: string
          media: Json
          model: string
          my_offer_amount: number
          network_deadline: string
          offers_count: number
          origin_shop_city: string
        }[]
      }
      get_parts_statistics: {
        Args: { p_shop_id: string }
        Returns: {
          low_stock_count: number
          total_quantity: number
          total_value: number
        }[]
      }
      get_pro_partner_directory: {
        Args: { _search?: string }
        Returns: {
          avg_delay_days: number
          certifications: string
          city: string
          coverage_area: string
          description: string
          failure_policy: string
          logo_url: string
          partner_code: string
          postal_code: string
          prices_include_vat: boolean
          pro_prices: Json
          public_email: string
          public_name: string
          public_phone: string
          return_policy: string
          shipping_modes: string
          shop_id: string
          slug: string
          specialties: string
          specialty_tags: string[]
          vat_exempt: boolean
          vat_rate: number
          warranty_terms: string
        }[]
      }
      get_public_diagnostic: { Args: { p_token: string }; Returns: Json }
      get_public_partner: { Args: { _slug: string }; Returns: Json }
      get_public_partner_directory: {
        Args: { _search?: string }
        Returns: {
          avg_delay_days: number
          certifications: string
          city: string
          coverage_area: string
          description: string
          has_website: boolean
          logo_url: string
          postal_code: string
          public_name: string
          shop_slug: string
          slug: string
          specialties: string
          specialty_tags: string[]
        }[]
      }
      get_satisfaction_survey_by_token: {
        Args: { p_token: string }
        Returns: {
          comment: string
          completed_at: string
          id: string
          rating: number
          sav_case_id: string
          sav_case_number: string
          sav_device_brand: string
          sav_device_model: string
          shop_id: string
          shop_logo_url: string
          shop_name: string
        }[]
      }
      get_sav_visit_counts: {
        Args: { p_sav_case_ids: string[] }
        Returns: {
          sav_case_id: string
          visit_count: number
        }[]
      }
      get_shared_sav_case: {
        Args: { _share_id: string }
        Returns: {
          accessories: Json
          ai_diagnostic: string
          attachments: Json
          case_number: string
          cost: number
          device_brand: string
          device_color: string
          device_imei: string
          device_model: string
          external_ref: string
          owner_shop_email: string
          owner_shop_name: string
          owner_shop_phone: string
          problem_description: string
          reason: string
          returned_at: string
          sav_case_id: string
          security_codes: Json
          sent_at: string
          share_id: string
          share_status: string
          sku: string
          status: string
          technician_comments: string
          unlock_pattern: string
        }[]
      }
      get_shared_sav_cases: {
        Args: Record<PropertyKey, never>
        Returns: {
          accessories: Json
          case_number: string
          cost: number
          device_brand: string
          device_color: string
          device_imei: string
          device_model: string
          external_ref: string
          owner_shop_id: string
          owner_shop_name: string
          problem_description: string
          reason: string
          sav_case_id: string
          sent_at: string
          share_id: string
          sku: string
          status: string
          unread_count: number
        }[]
      }
      get_shop_last_activity: { Args: { _shop_id: string }; Returns: string }
      get_shop_website: { Args: { p_slug: string }; Returns: Json }
      get_shops_config_progress: {
        Args: { _shop_ids?: string[] }
        Returns: {
          done_count: number
          shop_id: string
          total_steps: number
        }[]
      }
      get_signup_activation_report: {
        Args: Record<PropertyKey, never>
        Returns: {
          activation_status: string
          customer_count: number
          email: string
          first_name: string
          last_name: string
          last_path: string
          last_sign_in_at: string
          page_views: number
          role: string
          sav_count: number
          shop_id: string
          shop_name: string
          signed_up_at: string
          total_seconds: number
          user_id: string
        }[]
      }
      get_sms_credits_breakdown: {
        Args: { p_shop_id: string }
        Returns: {
          admin_added: number
          monthly_allocated: number
          monthly_remaining: number
          monthly_used: number
          purchased_and_admin_remaining: number
          purchased_and_admin_used: number
          purchased_total: number
          total_available: number
          total_remaining: number
        }[]
      }
      get_total_sms_credits: { Args: { p_shop_id: string }; Returns: number }
      get_tracking_info: {
        Args: { p_tracking_slug: string }
        Returns: {
          case_number: string
          created_at: string
          customer_first_name: string
          device_brand: string
          device_model: string
          loaner_brand: string
          loaner_category: string
          loaner_color: string
          loaner_expected_return_at: string
          loaner_loaned_at: string
          loaner_model: string
          loaner_name: string
          sav_case_id: string
          sav_type: string
          shop_address: string
          shop_email: string
          shop_logo_url: string
          shop_name: string
          shop_phone: string
          status: string
          total_cost: number
        }[]
      }
      get_tracking_messages: {
        Args: { p_tracking_slug: string }
        Returns: {
          attachments: Json
          created_at: string
          id: string
          message: string
          sender_name: string
          sender_type: string
        }[]
      }
      get_usage_click_labels: {
        Args: { _days?: number; _device?: string; _path: string }
        Returns: {
          clicks: number
          element_label: string
        }[]
      }
      get_usage_heatmap: {
        Args: { _days?: number; _device?: string; _path: string }
        Returns: {
          weight: number
          x_pct: number
          y_pct: number
        }[]
      }
      get_usage_page_stats: {
        Args: { _days?: number }
        Returns: {
          avg_seconds: number
          path: string
          total_seconds: number
          unique_users: number
          views: number
        }[]
      }
      get_usage_tracking_health: {
        Args: Record<PropertyKey, never>
        Returns: {
          clicks_24h: number
          last_click: string
          last_page_view: string
          page_views_24h: number
        }[]
      }
      has_shop_role_permission: {
        Args: { _permission: string; _shop_id: string }
        Returns: boolean
      }
      increment_faq_click: { Args: { faq_id: string }; Returns: undefined }
      invite_user_to_shop: {
        Args: {
          p_email: string
          p_first_name: string
          p_last_name: string
          p_phone: string
          p_role: Database["public"]["Enums"]["user_role"]
          p_shop_id: string
        }
        Returns: Json
      }
      is_final_sav_status: {
        Args: { p_shop_id: string; p_status: string }
        Returns: boolean
      }
      is_my_buyback_request: {
        Args: { p_request_id: string }
        Returns: boolean
      }
      is_shop_admin: { Args: { check_user_id?: string }; Returns: boolean }
      is_shop_name_available: {
        Args: { _exclude_shop_id?: string; _name: string }
        Returns: boolean
      }
      is_super_admin: { Args: { check_user_id?: string }; Returns: boolean }
      list_ghost_reserved_parts: {
        Args: { p_shop_id: string }
        Returns: {
          expected_reserved: number
          ghost_units: number
          id: string
          name: string
          reference: string
          reserved_quantity: number
          sku: string
        }[]
      }
      list_savs_for_ghost_reserved_parts: {
        Args: { p_shop_id: string }
        Returns: {
          case_number: string
          created_at: string
          device_brand: string
          device_model: string
          ghost_units: number
          is_final: boolean
          part_id: string
          part_name: string
          part_reference: string
          quantity: number
          sav_case_id: string
          sav_type: string
          status: string
        }[]
      }
      loaner_return_open: { Args: { p_token: string }; Returns: Json }
      loaner_return_shop: { Args: { p_token: string }; Returns: string }
      loaner_return_submit: {
        Args: {
          p_condition: string
          p_notes: string
          p_photos: string[]
          p_token: string
        }
        Returns: Json
      }
      mark_tracking_messages_read: {
        Args: { p_tracking_slug: string }
        Returns: undefined
      }
      mask_phone_number: { Args: { phone_number: string }; Returns: string }
      mobile_sav_open: { Args: { p_token: string }; Returns: Json }
      mobile_sav_submit: {
        Args: { p_payload: Json; p_token: string }
        Returns: Json
      }
      normalize_shop_name: { Args: { _name: string }; Returns: string }
      open_buyback_to_network: { Args: { p_token: string }; Returns: Json }
      purge_old_usage_events: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      recalculate_inventory_session_totals: {
        Args: { _session_id: string }
        Returns: undefined
      }
      recalculate_part_reservations: {
        Args: { p_shop_id?: string }
        Returns: Json
      }
      record_sav_visit: {
        Args: {
          p_tracking_slug: string
          p_visitor_ip?: string
          p_visitor_user_agent?: string
        }
        Returns: undefined
      }
      record_usage_events: { Args: { _events: Json }; Returns: undefined }
      reset_monthly_counters: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      reset_monthly_sms_credits: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      resolve_partner_code: {
        Args: { _code: string }
        Returns: {
          city: string
          is_published: boolean
          public_name: string
          shop_id: string
          shop_name: string
          specialties: string
        }[]
      }
      respond_to_appointment_by_token: {
        Args: {
          _action: string
          _counter_datetime?: string
          _counter_message?: string
          _token: string
        }
        Returns: Json
      }
      respond_to_buyback_offer: {
        Args: {
          p_action: string
          p_offer_id: string
          p_open_network?: boolean
          p_token: string
        }
        Returns: Json
      }
      seed_demo_shop: { Args: { _activity: string }; Returns: Json }
      send_client_tracking_message: {
        Args: {
          p_message: string
          p_sender_name: string
          p_tracking_slug: string
        }
        Returns: string
      }
      set_inventory_item_count: {
        Args: {
          _counted_quantity: number
          _entry_method?: string
          _item_id: string
          _line_status: string
          _notes?: string
          _session_id: string
        }
        Returns: {
          applied_new_quantity: number | null
          applied_previous_quantity: number | null
          counted_at: string | null
          counted_quantity: number | null
          created_at: string
          entry_method: string | null
          expected_quantity: number
          id: string
          inventory_session_id: string
          is_missing: boolean
          last_scanned_code: string | null
          line_status: string
          notes: string | null
          part_id: string | null
          part_name: string
          part_reference: string | null
          part_sku: string | null
          part_supplier: string | null
          position: number
          scan_count: number
          shop_id: string
          unit_cost: number
          updated_at: string
          variance_quantity: number
          variance_value: number
        }
        SetofOptions: {
          from: "*"
          to: "inventory_session_items"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      shop_is_publicly_visible: { Args: { _shop_id: string }; Returns: boolean }
      shop_name_key: { Args: { _name: string }; Returns: string }
      submit_buyback_request:
        | {
            Args: {
              p_answers: Json
              p_brand: string
              p_category: string
              p_customer_city: string
              p_customer_email: string
              p_customer_name: string
              p_customer_phone: string
              p_customer_postal_code: string
              p_media: Json
              p_model: string
              p_slug: string
            }
            Returns: string
          }
        | {
            Args: {
              p_answers: Json
              p_brand: string
              p_category: string
              p_customer_city: string
              p_customer_email: string
              p_customer_name: string
              p_customer_phone: string
              p_customer_postal_code: string
              p_marketing_consent?: boolean
              p_media: Json
              p_model: string
              p_slug: string
            }
            Returns: string
          }
      submit_buyback_request_national:
        | {
            Args: {
              p_answers: Json
              p_brand: string
              p_category: string
              p_customer_city: string
              p_customer_email: string
              p_customer_name: string
              p_customer_phone: string
              p_customer_postal_code: string
              p_media: Json
              p_model: string
              p_shop_id: string
            }
            Returns: string
          }
        | {
            Args: {
              p_answers: Json
              p_brand: string
              p_category: string
              p_customer_city: string
              p_customer_email: string
              p_customer_name: string
              p_customer_phone: string
              p_customer_postal_code: string
              p_marketing_consent?: boolean
              p_media: Json
              p_model: string
              p_shop_id: string
            }
            Returns: string
          }
      submit_network_buyback_offer: {
        Args: {
          p_ai_high?: number
          p_ai_low?: number
          p_ai_mid?: number
          p_amount: number
          p_conditions: string
          p_message: string
          p_request_id: string
        }
        Returns: string
      }
      submit_satisfaction_survey: {
        Args: { p_comment: string; p_rating: number; p_token: string }
        Returns: Json
      }
      unaccent_fallback: { Args: { input: string }; Returns: string }
      update_my_buyback_profile: {
        Args: {
          p_city: string
          p_full_name: string
          p_marketing_consent: boolean
          p_phone: string
          p_postal_code: string
        }
        Returns: undefined
      }
    }
    Enums: {
      appointment_status:
        | "proposed"
        | "confirmed"
        | "counter_proposed"
        | "cancelled"
        | "completed"
        | "no_show"
      appointment_type: "deposit" | "pickup" | "diagnostic" | "repair"
      sav_status:
        | "pending"
        | "in_progress"
        | "testing"
        | "ready"
        | "delivered"
        | "cancelled"
        | "parts_ordered"
        | "parts_received"
      user_role: "super_admin" | "shop_admin" | "technician" | "admin"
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
      appointment_status: [
        "proposed",
        "confirmed",
        "counter_proposed",
        "cancelled",
        "completed",
        "no_show",
      ],
      appointment_type: ["deposit", "pickup", "diagnostic", "repair"],
      sav_status: [
        "pending",
        "in_progress",
        "testing",
        "ready",
        "delivered",
        "cancelled",
        "parts_ordered",
        "parts_received",
      ],
      user_role: ["super_admin", "shop_admin", "technician", "admin"],
    },
  },
} as const
