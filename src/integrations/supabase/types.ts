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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      ai_feature_state: {
        Row: {
          blocked: boolean
          feature: string
          message: string | null
          reason: string | null
          status: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          blocked?: boolean
          feature: string
          message?: string | null
          reason?: string | null
          status?: number | null
          updated_at?: string
        }
        Update: {
          blocked?: boolean
          feature?: string
          message?: string | null
          reason?: string | null
          status?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      alerts: {
        Row: {
          channel: string
          delivery_status: string
          donor_id: string
          id: string
          message: string
          request_id: string
          sent_at: string
          step: number
        }
        ComputedFields: never
        Insert: {
          channel: string
          delivery_status?: string
          donor_id: string
          id?: string
          message: string
          request_id: string
          sent_at?: string
          step: number
        }
        Update: {
          channel?: string
          delivery_status?: string
          donor_id?: string
          id?: string
          message?: string
          request_id?: string
          sent_at?: string
          step?: number
        }
        Relationships: [
          {
            foreignKeyName: "alerts_donor_id_fkey"
            columns: ["donor_id"]
            isOneToOne: false
            referencedRelation: "donors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "alerts_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "emergency_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_log: {
        Row: {
          action: string
          created_at: string
          id: string
          record_id: string | null
          table_name: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          id?: string
          record_id?: string | null
          table_name: string
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          id?: string
          record_id?: string | null
          table_name?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "audit_log_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      children: {
        Row: {
          age: number
          blood_group: string
          consent_given: boolean
          created_at: string
          created_by: string | null
          facility_id: string
          full_name: string
          guardian_name: string
          guardian_phone: string
          id: string
          notes: string | null
          rh: string
          sex: string
        }
        ComputedFields: never
        Insert: {
          age: number
          blood_group?: string
          consent_given?: boolean
          created_at?: string
          created_by?: string | null
          facility_id: string
          full_name: string
          guardian_name: string
          guardian_phone: string
          id?: string
          notes?: string | null
          rh?: string
          sex: string
        }
        Update: {
          age?: number
          blood_group?: string
          consent_given?: boolean
          created_at?: string
          created_by?: string | null
          facility_id?: string
          full_name?: string
          guardian_name?: string
          guardian_phone?: string
          id?: string
          notes?: string | null
          rh?: string
          sex?: string
        }
        Relationships: [
          {
            foreignKeyName: "children_facility_id_fkey"
            columns: ["facility_id"]
            isOneToOne: false
            referencedRelation: "facilities"
            referencedColumns: ["id"]
          },
        ]
      }
      donors: {
        Row: {
          age: number | null
          blood_group: string
          created_at: string
          donor_type: string
          full_name: string
          group_source: string
          id: string
          language: string
          last_donation_date: string | null
          phone: string
          preferred_channel: string
          relationship: string
          rh: string
          sex: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          age?: number | null
          blood_group?: string
          created_at?: string
          donor_type?: string
          full_name: string
          group_source?: string
          id?: string
          language?: string
          last_donation_date?: string | null
          phone: string
          preferred_channel?: string
          relationship?: string
          rh?: string
          sex?: string | null
          status?: string
        }
        Update: {
          age?: number | null
          blood_group?: string
          created_at?: string
          donor_type?: string
          full_name?: string
          group_source?: string
          id?: string
          language?: string
          last_donation_date?: string | null
          phone?: string
          preferred_channel?: string
          relationship?: string
          rh?: string
          sex?: string | null
          status?: string
        }
        Relationships: []
      }
      emergency_requests: {
        Row: {
          closed_at: string | null
          created_at: string
          created_by: string | null
          current_step: number
          facility_id: string
          id: string
          is_drill: boolean
          status: string
          units_needed: number
          woman_id: string
        }
        ComputedFields: never
        Insert: {
          closed_at?: string | null
          created_at?: string
          created_by?: string | null
          current_step?: number
          facility_id: string
          id?: string
          is_drill?: boolean
          status?: string
          units_needed: number
          woman_id: string
        }
        Update: {
          closed_at?: string | null
          created_at?: string
          created_by?: string | null
          current_step?: number
          facility_id?: string
          id?: string
          is_drill?: boolean
          status?: string
          units_needed?: number
          woman_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "emergency_requests_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "emergency_requests_facility_id_fkey"
            columns: ["facility_id"]
            isOneToOne: false
            referencedRelation: "facilities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "emergency_requests_woman_id_fkey"
            columns: ["woman_id"]
            isOneToOne: false
            referencedRelation: "women"
            referencedColumns: ["id"]
          },
        ]
      }
      facilities: {
        Row: {
          created_at: string
          district: string
          has_blood_bank: boolean
          id: string
          name: string
          type: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          district: string
          has_blood_bank?: boolean
          id?: string
          name: string
          type: string
        }
        Update: {
          created_at?: string
          district?: string
          has_blood_bank?: boolean
          id?: string
          name?: string
          type?: string
        }
        Relationships: []
      }
      message_log: {
        Row: {
          body: string
          created_at: string
          direction: string
          id: string
          phone: string
          related_request_id: string | null
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          direction: string
          id?: string
          phone: string
          related_request_id?: string | null
        }
        Update: {
          body?: string
          created_at?: string
          direction?: string
          id?: string
          phone?: string
          related_request_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "message_log_related_request_id_fkey"
            columns: ["related_request_id"]
            isOneToOne: false
            referencedRelation: "emergency_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      pledges: {
        Row: {
          backup: boolean
          confirmed_at: string | null
          created_at: string
          donor_id: string
          eligibility_ok: boolean | null
          id: string
          pledge_status: string
          woman_id: string
        }
        ComputedFields: never
        Insert: {
          backup?: boolean
          confirmed_at?: string | null
          created_at?: string
          donor_id: string
          eligibility_ok?: boolean | null
          id?: string
          pledge_status?: string
          woman_id: string
        }
        Update: {
          backup?: boolean
          confirmed_at?: string | null
          created_at?: string
          donor_id?: string
          eligibility_ok?: boolean | null
          id?: string
          pledge_status?: string
          woman_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pledges_donor_id_fkey"
            columns: ["donor_id"]
            isOneToOne: false
            referencedRelation: "donors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pledges_woman_id_fkey"
            columns: ["woman_id"]
            isOneToOne: false
            referencedRelation: "women"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          facility_id: string | null
          full_name: string
          id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          facility_id?: string | null
          full_name?: string
          id: string
        }
        Update: {
          created_at?: string
          facility_id?: string | null
          full_name?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_facility_id_fkey"
            columns: ["facility_id"]
            isOneToOne: false
            referencedRelation: "facilities"
            referencedColumns: ["id"]
          },
        ]
      }
      replies: {
        Row: {
          alert_id: string
          arrived_at: string | null
          donor_id: string
          id: string
          received_at: string
          request_id: string
          response: string
          tested_group: string | null
          tested_rh: string | null
        }
        ComputedFields: never
        Insert: {
          alert_id: string
          arrived_at?: string | null
          donor_id: string
          id?: string
          received_at?: string
          request_id: string
          response: string
          tested_group?: string | null
          tested_rh?: string | null
        }
        Update: {
          alert_id?: string
          arrived_at?: string | null
          donor_id?: string
          id?: string
          received_at?: string
          request_id?: string
          response?: string
          tested_group?: string | null
          tested_rh?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "replies_alert_id_fkey"
            columns: ["alert_id"]
            isOneToOne: false
            referencedRelation: "alerts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "replies_donor_id_fkey"
            columns: ["donor_id"]
            isOneToOne: false
            referencedRelation: "donors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "replies_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "emergency_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      settings: {
        Row: {
          created_at: string
          demo_mode: boolean
          id: number
          sms_provider: string
          step2_minutes: number
          step3_minutes: number
          step4_minutes: number
          templates: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          demo_mode?: boolean
          id?: number
          sms_provider?: string
          step2_minutes?: number
          step3_minutes?: number
          step4_minutes?: number
          templates?: NonNullable<Json>
        }
        Update: {
          created_at?: string
          demo_mode?: boolean
          id?: number
          sms_provider?: string
          step2_minutes?: number
          step3_minutes?: number
          step4_minutes?: number
          templates?: NonNullable<Json>
        }
        Relationships: []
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
      women: {
        Row: {
          age: number
          anc_facility_id: string
          blood_group: string
          clinic_code: string
          consent_date: string | null
          consent_given: boolean
          created_at: string
          delivery_facility_id: string
          expected_delivery_date: string
          first_name: string
          id: string
          notes: string | null
          phone: string | null
          rh: string
          status: string
        }
        ComputedFields: never
        Insert: {
          age: number
          anc_facility_id: string
          blood_group?: string
          clinic_code: string
          consent_date?: string | null
          consent_given?: boolean
          created_at?: string
          delivery_facility_id: string
          expected_delivery_date: string
          first_name: string
          id?: string
          notes?: string | null
          phone?: string | null
          rh?: string
          status?: string
        }
        Update: {
          age?: number
          anc_facility_id?: string
          blood_group?: string
          clinic_code?: string
          consent_date?: string | null
          consent_given?: boolean
          created_at?: string
          delivery_facility_id?: string
          expected_delivery_date?: string
          first_name?: string
          id?: string
          notes?: string | null
          phone?: string | null
          rh?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "women_anc_facility_id_fkey"
            columns: ["anc_facility_id"]
            isOneToOne: false
            referencedRelation: "facilities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "women_delivery_facility_id_fkey"
            columns: ["delivery_facility_id"]
            isOneToOne: false
            referencedRelation: "facilities"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      bf_action: { Args: { kind: string; payload: Json }; Returns: Json }
      bf_data: { Args: Record<PropertyKey, never>; Returns: Json }
      bf_escalate: {
        Args: { force_next?: boolean; rid: string }
        Returns: undefined
      }
      bf_register_child: { Args: { payload: Json }; Returns: Json }
      bf_register_queued: { Args: { payload: Json }; Returns: Json }
      bf_register_volunteer: { Args: { payload: Json }; Returns: Json }
      bf_send: {
        Args: { body_text: string; phone_number: string; req?: string }
        Returns: undefined
      }
      bf_template: { Args: { kind: string; lang?: string }; Returns: string }
      bf_tick: { Args: Record<PropertyKey, never>; Returns: undefined }
      call_rank: {
        Args: { dg: string; dr: string; wg: string; wr: string }
        Returns: string
      }
      can_request: { Args: { r: string }; Returns: boolean }
      can_woman: { Args: { w: string }; Returns: boolean }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      staff_facility: { Args: Record<PropertyKey, never>; Returns: string }
    }
    Enums: {
      app_role: "anc_midwife" | "ward_midwife" | "blood_bank" | "admin"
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
      app_role: ["anc_midwife", "ward_midwife", "blood_bank", "admin"],
    },
  },
} as const
