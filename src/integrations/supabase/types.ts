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
      adopters: {
        Row: {
          allergies: boolean | null
          budget: number
          cep: string | null
          complement: string | null
          created_at: string | null
          experience_level: Database["public"]["Enums"]["experience_level"]
          has_elderly: boolean | null
          has_kids: boolean | null
          has_other_pets: boolean | null
          has_yard: boolean | null
          home_type: Database["public"]["Enums"]["home_type"]
          hours_away_per_day: number
          id: string
          is_suspended: boolean | null
          lifestyle: Database["public"]["Enums"]["lifestyle"]
          neighborhood: string | null
          number: string | null
          preferred_energy: string[] | null
          preferred_personality: string[] | null
          preferred_temperament: string[] | null
          space_m2: number
          state: string | null
          street: string | null
          suspension_reason: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          allergies?: boolean | null
          budget: number
          cep?: string | null
          complement?: string | null
          created_at?: string | null
          experience_level: Database["public"]["Enums"]["experience_level"]
          has_elderly?: boolean | null
          has_kids?: boolean | null
          has_other_pets?: boolean | null
          has_yard?: boolean | null
          home_type: Database["public"]["Enums"]["home_type"]
          hours_away_per_day: number
          id?: string
          is_suspended?: boolean | null
          lifestyle: Database["public"]["Enums"]["lifestyle"]
          neighborhood?: string | null
          number?: string | null
          preferred_energy?: string[] | null
          preferred_personality?: string[] | null
          preferred_temperament?: string[] | null
          space_m2: number
          state?: string | null
          street?: string | null
          suspension_reason?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          allergies?: boolean | null
          budget?: number
          cep?: string | null
          complement?: string | null
          created_at?: string | null
          experience_level?: Database["public"]["Enums"]["experience_level"]
          has_elderly?: boolean | null
          has_kids?: boolean | null
          has_other_pets?: boolean | null
          has_yard?: boolean | null
          home_type?: Database["public"]["Enums"]["home_type"]
          hours_away_per_day?: number
          id?: string
          is_suspended?: boolean | null
          lifestyle?: Database["public"]["Enums"]["lifestyle"]
          neighborhood?: string | null
          number?: string | null
          preferred_energy?: string[] | null
          preferred_personality?: string[] | null
          preferred_temperament?: string[] | null
          space_m2?: number
          state?: string | null
          street?: string | null
          suspension_reason?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      applications: {
        Row: {
          additional_info: string | null
          additional_questions: Json | null
          adopter_id: string
          compatibility_score: number | null
          created_at: string | null
          id: string
          motivation: string
          pet_id: string
          status: Database["public"]["Enums"]["application_status"] | null
          updated_at: string | null
        }
        Insert: {
          additional_info?: string | null
          additional_questions?: Json | null
          adopter_id: string
          compatibility_score?: number | null
          created_at?: string | null
          id?: string
          motivation: string
          pet_id: string
          status?: Database["public"]["Enums"]["application_status"] | null
          updated_at?: string | null
        }
        Update: {
          additional_info?: string | null
          additional_questions?: Json | null
          adopter_id?: string
          compatibility_score?: number | null
          created_at?: string | null
          id?: string
          motivation?: string
          pet_id?: string
          status?: Database["public"]["Enums"]["application_status"] | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "applications_adopter_id_fkey"
            columns: ["adopter_id"]
            isOneToOne: false
            referencedRelation: "adopters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "applications_pet_id_fkey"
            columns: ["pet_id"]
            isOneToOne: false
            referencedRelation: "pets"
            referencedColumns: ["id"]
          },
        ]
      }
      institutions: {
        Row: {
          address: string
          cep: string | null
          city: string
          cnpj: string
          complement: string | null
          created_at: string | null
          description: string | null
          id: string
          is_suspended: boolean | null
          name: string
          neighborhood: string | null
          number: string | null
          phone: string
          policies: string | null
          state: string
          street: string | null
          suspension_reason: string | null
          updated_at: string | null
          user_id: string
          website: string | null
        }
        Insert: {
          address: string
          cep?: string | null
          city: string
          cnpj: string
          complement?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          is_suspended?: boolean | null
          name: string
          neighborhood?: string | null
          number?: string | null
          phone: string
          policies?: string | null
          state: string
          street?: string | null
          suspension_reason?: string | null
          updated_at?: string | null
          user_id: string
          website?: string | null
        }
        Update: {
          address?: string
          cep?: string | null
          city?: string
          cnpj?: string
          complement?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          is_suspended?: boolean | null
          name?: string
          neighborhood?: string | null
          number?: string | null
          phone?: string
          policies?: string | null
          state?: string
          street?: string | null
          suspension_reason?: string | null
          updated_at?: string | null
          user_id?: string
          website?: string | null
        }
        Relationships: []
      }
      matches: {
        Row: {
          adopter_id: string
          ai_analysis: string | null
          compatibility_score: number
          created_at: string | null
          factors: Json | null
          id: string
          pet_id: string
        }
        Insert: {
          adopter_id: string
          ai_analysis?: string | null
          compatibility_score: number
          created_at?: string | null
          factors?: Json | null
          id?: string
          pet_id: string
        }
        Update: {
          adopter_id?: string
          ai_analysis?: string | null
          compatibility_score?: number
          created_at?: string | null
          factors?: Json | null
          id?: string
          pet_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "matches_adopter_id_fkey"
            columns: ["adopter_id"]
            isOneToOne: false
            referencedRelation: "adopters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "matches_pet_id_fkey"
            columns: ["pet_id"]
            isOneToOne: false
            referencedRelation: "pets"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          created_at: string | null
          id: string
          is_read: boolean | null
          message: string
          related_id: string | null
          title: string
          type: Database["public"]["Enums"]["notification_type"]
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          is_read?: boolean | null
          message: string
          related_id?: string | null
          title: string
          type: Database["public"]["Enums"]["notification_type"]
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          is_read?: boolean | null
          message?: string
          related_id?: string | null
          title?: string
          type?: Database["public"]["Enums"]["notification_type"]
          user_id?: string
        }
        Relationships: []
      }
      pets: {
        Row: {
          adaptable_to_apartment: boolean | null
          age_months: number | null
          age_years: number
          breed: string | null
          created_at: string | null
          description: string | null
          energy: Database["public"]["Enums"]["pet_energy"]
          good_with_kids: boolean | null
          good_with_other_pets: boolean | null
          id: string
          institution_id: string
          is_available: boolean | null
          name: string
          neutered: boolean | null
          personality: string[] | null
          photos: string[] | null
          requires_experience: boolean | null
          size: Database["public"]["Enums"]["pet_size"]
          special_needs: Database["public"]["Enums"]["special_needs"] | null
          special_needs_description: string | null
          species: string
          temperament: Database["public"]["Enums"]["pet_temperament"]
          updated_at: string | null
          vaccinated: boolean | null
        }
        Insert: {
          adaptable_to_apartment?: boolean | null
          age_months?: number | null
          age_years: number
          breed?: string | null
          created_at?: string | null
          description?: string | null
          energy: Database["public"]["Enums"]["pet_energy"]
          good_with_kids?: boolean | null
          good_with_other_pets?: boolean | null
          id?: string
          institution_id: string
          is_available?: boolean | null
          name: string
          neutered?: boolean | null
          personality?: string[] | null
          photos?: string[] | null
          requires_experience?: boolean | null
          size: Database["public"]["Enums"]["pet_size"]
          special_needs?: Database["public"]["Enums"]["special_needs"] | null
          special_needs_description?: string | null
          species: string
          temperament: Database["public"]["Enums"]["pet_temperament"]
          updated_at?: string | null
          vaccinated?: boolean | null
        }
        Update: {
          adaptable_to_apartment?: boolean | null
          age_months?: number | null
          age_years?: number
          breed?: string | null
          created_at?: string | null
          description?: string | null
          energy?: Database["public"]["Enums"]["pet_energy"]
          good_with_kids?: boolean | null
          good_with_other_pets?: boolean | null
          id?: string
          institution_id?: string
          is_available?: boolean | null
          name?: string
          neutered?: boolean | null
          personality?: string[] | null
          photos?: string[] | null
          requires_experience?: boolean | null
          size?: Database["public"]["Enums"]["pet_size"]
          special_needs?: Database["public"]["Enums"]["special_needs"] | null
          special_needs_description?: string | null
          species?: string
          temperament?: Database["public"]["Enums"]["pet_temperament"]
          updated_at?: string | null
          vaccinated?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "pets_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institutions"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          cep: string | null
          city: string | null
          complement: string | null
          created_at: string | null
          email: string
          full_name: string
          id: string
          neighborhood: string | null
          number: string | null
          phone: string | null
          state: string | null
          street: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          avatar_url?: string | null
          cep?: string | null
          city?: string | null
          complement?: string | null
          created_at?: string | null
          email: string
          full_name: string
          id?: string
          neighborhood?: string | null
          number?: string | null
          phone?: string | null
          state?: string | null
          street?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          cep?: string | null
          city?: string | null
          complement?: string | null
          created_at?: string | null
          email?: string
          full_name?: string
          id?: string
          neighborhood?: string | null
          number?: string | null
          phone?: string | null
          state?: string | null
          street?: string | null
          updated_at?: string | null
          user_id?: string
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
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      can_institution_view_adopter: {
        Args: { _adopter_id: string; _user_id: string }
        Returns: boolean
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "adopter" | "institution"
      application_status:
        | "pending"
        | "approved"
        | "rejected"
        | "more-info-requested"
      experience_level: "nenhuma" | "basica" | "intermediaria" | "avancada"
      home_type: "casa" | "apartamento" | "chacara" | "sitio"
      lifestyle: "sedentario" | "moderado" | "ativo" | "muito-ativo"
      notification_type:
        | "new_application"
        | "application_status"
        | "additional_info_request"
        | "additional_info_response"
        | "account_suspended"
        | "new_match"
      pet_energy: "baixa" | "media" | "alta"
      pet_size: "pequeno" | "medio" | "grande"
      pet_temperament:
        | "calmo"
        | "brincalhao"
        | "protetor"
        | "independente"
        | "sociavel"
      special_needs:
        | "nenhuma"
        | "medicacao"
        | "dieta"
        | "mobilidade"
        | "comportamental"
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
      app_role: ["admin", "adopter", "institution"],
      application_status: [
        "pending",
        "approved",
        "rejected",
        "more-info-requested",
      ],
      experience_level: ["nenhuma", "basica", "intermediaria", "avancada"],
      home_type: ["casa", "apartamento", "chacara", "sitio"],
      lifestyle: ["sedentario", "moderado", "ativo", "muito-ativo"],
      notification_type: [
        "new_application",
        "application_status",
        "additional_info_request",
        "additional_info_response",
        "account_suspended",
        "new_match",
      ],
      pet_energy: ["baixa", "media", "alta"],
      pet_size: ["pequeno", "medio", "grande"],
      pet_temperament: [
        "calmo",
        "brincalhao",
        "protetor",
        "independente",
        "sociavel",
      ],
      special_needs: [
        "nenhuma",
        "medicacao",
        "dieta",
        "mobilidade",
        "comportamental",
      ],
    },
  },
} as const
