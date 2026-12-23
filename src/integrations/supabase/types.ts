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
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      audio_messages: {
        Row: {
          author_name: string
          created_at: string
          description: string
          id: string
          length_label: string
          media_id: string | null
          sort_order: number
          source: string
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author_name?: string
          created_at?: string
          description?: string
          id?: string
          length_label?: string
          media_id?: string | null
          sort_order?: number
          source?: string
          status?: string
          title?: string
          updated_at?: string
        }
        Update: {
          author_name?: string
          created_at?: string
          description?: string
          id?: string
          length_label?: string
          media_id?: string | null
          sort_order?: number
          source?: string
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "audio_messages_media_id_fkey"
            columns: ["media_id"]
            isOneToOne: false
            referencedRelation: "media_assets"
            referencedColumns: ["id"]
          },
        ]
      }
      challenge_secrets: {
        Row: {
          challenge_id: string
          content: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          challenge_id: string
          content?: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          challenge_id?: string
          content?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "challenge_secrets_challenge_id_fkey"
            columns: ["challenge_id"]
            isOneToOne: true
            referencedRelation: "challenges"
            referencedColumns: ["id"]
          },
        ]
      }
      challenges: {
        Row: {
          admin_label: string
          content: NonNullable<Json>
          created_at: string
          enabled: boolean
          id: string
          key: string
          page_slug: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          admin_label: string
          content?: NonNullable<Json>
          created_at?: string
          enabled?: boolean
          id?: string
          key: string
          page_slug: string
          updated_at?: string
        }
        Update: {
          admin_label?: string
          content?: NonNullable<Json>
          created_at?: string
          enabled?: boolean
          id?: string
          key?: string
          page_slug?: string
          updated_at?: string
        }
        Relationships: []
      }
      content_versions: {
        Row: {
          created_at: string
          created_by: string | null
          entity_id: string
          entity_type: string
          id: string
          label: string
          snapshot: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          entity_id: string
          entity_type: string
          id?: string
          label?: string
          snapshot: NonNullable<Json>
        }
        Update: {
          created_at?: string
          created_by?: string | null
          entity_id?: string
          entity_type?: string
          id?: string
          label?: string
          snapshot?: NonNullable<Json>
        }
        Relationships: []
      }
      guestbook_entries: {
        Row: {
          author_name: string
          created_at: string
          id: string
          message: string
          relation: string
          sort_order: number
          source: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author_name: string
          created_at?: string
          id?: string
          message: string
          relation?: string
          sort_order?: number
          source?: string
          status?: string
          updated_at?: string
        }
        Update: {
          author_name?: string
          created_at?: string
          id?: string
          message?: string
          relation?: string
          sort_order?: number
          source?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      guestbook_photos: {
        Row: {
          aspect: string
          caption: string
          created_at: string
          id: string
          media_id: string | null
          sort_order: number
          source: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          aspect?: string
          caption?: string
          created_at?: string
          id?: string
          media_id?: string | null
          sort_order?: number
          source?: string
          status?: string
          updated_at?: string
        }
        Update: {
          aspect?: string
          caption?: string
          created_at?: string
          id?: string
          media_id?: string | null
          sort_order?: number
          source?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "guestbook_photos_media_id_fkey"
            columns: ["media_id"]
            isOneToOne: false
            referencedRelation: "media_assets"
            referencedColumns: ["id"]
          },
        ]
      }
      letters: {
        Row: {
          author_name: string
          body: string
          created_at: string
          id: string
          sort_order: number
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author_name: string
          body?: string
          created_at?: string
          id?: string
          sort_order?: number
          status?: string
          title?: string
          updated_at?: string
        }
        Update: {
          author_name?: string
          body?: string
          created_at?: string
          id?: string
          sort_order?: number
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      media_assets: {
        Row: {
          alt_text: string
          bucket: string | null
          caption: string
          created_at: string
          description: string
          display_name: string
          duration_seconds: number | null
          embed_provider: string | null
          external_url: string | null
          folder_id: string | null
          height: number | null
          id: string
          is_public: boolean
          kind: string
          mime_type: string | null
          original_filename: string | null
          poster_media_id: string | null
          size_bytes: number | null
          storage_path: string | null
          updated_at: string
          width: number | null
        }
        ComputedFields: never
        Insert: {
          alt_text?: string
          bucket?: string | null
          caption?: string
          created_at?: string
          description?: string
          display_name: string
          duration_seconds?: number | null
          embed_provider?: string | null
          external_url?: string | null
          folder_id?: string | null
          height?: number | null
          id?: string
          is_public?: boolean
          kind: string
          mime_type?: string | null
          original_filename?: string | null
          poster_media_id?: string | null
          size_bytes?: number | null
          storage_path?: string | null
          updated_at?: string
          width?: number | null
        }
        Update: {
          alt_text?: string
          bucket?: string | null
          caption?: string
          created_at?: string
          description?: string
          display_name?: string
          duration_seconds?: number | null
          embed_provider?: string | null
          external_url?: string | null
          folder_id?: string | null
          height?: number | null
          id?: string
          is_public?: boolean
          kind?: string
          mime_type?: string | null
          original_filename?: string | null
          poster_media_id?: string | null
          size_bytes?: number | null
          storage_path?: string | null
          updated_at?: string
          width?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "media_assets_folder_id_fkey"
            columns: ["folder_id"]
            isOneToOne: false
            referencedRelation: "media_folders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "media_assets_poster_media_id_fkey"
            columns: ["poster_media_id"]
            isOneToOne: false
            referencedRelation: "media_assets"
            referencedColumns: ["id"]
          },
        ]
      }
      media_folders: {
        Row: {
          created_at: string
          id: string
          name: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      memories: {
        Row: {
          aspect: string
          caption: string
          created_at: string
          id: string
          media_id: string | null
          sort_order: number
          status: string
          updated_at: string
          when_label: string
        }
        ComputedFields: never
        Insert: {
          aspect?: string
          caption?: string
          created_at?: string
          id?: string
          media_id?: string | null
          sort_order?: number
          status?: string
          updated_at?: string
          when_label?: string
        }
        Update: {
          aspect?: string
          caption?: string
          created_at?: string
          id?: string
          media_id?: string | null
          sort_order?: number
          status?: string
          updated_at?: string
          when_label?: string
        }
        Relationships: [
          {
            foreignKeyName: "memories_media_id_fkey"
            columns: ["media_id"]
            isOneToOne: false
            referencedRelation: "media_assets"
            referencedColumns: ["id"]
          },
        ]
      }
      page_section_drafts: {
        Row: {
          background_media_id: string | null
          content: NonNullable<Json>
          is_visible: boolean
          section_id: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          background_media_id?: string | null
          content?: NonNullable<Json>
          is_visible?: boolean
          section_id: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          background_media_id?: string | null
          content?: NonNullable<Json>
          is_visible?: boolean
          section_id?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "page_section_drafts_background_media_id_fkey"
            columns: ["background_media_id"]
            isOneToOne: false
            referencedRelation: "media_assets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "page_section_drafts_section_id_fkey"
            columns: ["section_id"]
            isOneToOne: true
            referencedRelation: "page_sections"
            referencedColumns: ["id"]
          },
        ]
      }
      page_sections: {
        Row: {
          admin_label: string
          background_media_id: string | null
          content: NonNullable<Json>
          created_at: string
          id: string
          is_builtin: boolean
          is_published: boolean
          is_visible: boolean
          page_id: string
          published_at: string | null
          section_key: string
          section_type: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          admin_label: string
          background_media_id?: string | null
          content?: NonNullable<Json>
          created_at?: string
          id?: string
          is_builtin?: boolean
          is_published?: boolean
          is_visible?: boolean
          page_id: string
          published_at?: string | null
          section_key: string
          section_type: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          admin_label?: string
          background_media_id?: string | null
          content?: NonNullable<Json>
          created_at?: string
          id?: string
          is_builtin?: boolean
          is_published?: boolean
          is_visible?: boolean
          page_id?: string
          published_at?: string | null
          section_key?: string
          section_type?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "page_sections_background_media_id_fkey"
            columns: ["background_media_id"]
            isOneToOne: false
            referencedRelation: "media_assets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "page_sections_page_id_fkey"
            columns: ["page_id"]
            isOneToOne: false
            referencedRelation: "pages"
            referencedColumns: ["id"]
          },
        ]
      }
      pages: {
        Row: {
          created_at: string
          id: string
          meta_description: string
          nav_label: string
          share_description: string
          share_media_id: string | null
          share_title: string
          slug: string
          sort_order: number
          tab_title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          meta_description?: string
          nav_label: string
          share_description?: string
          share_media_id?: string | null
          share_title?: string
          slug: string
          sort_order?: number
          tab_title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          meta_description?: string
          nav_label?: string
          share_description?: string
          share_media_id?: string | null
          share_title?: string
          slug?: string
          sort_order?: number
          tab_title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "pages_share_media_id_fkey"
            columns: ["share_media_id"]
            isOneToOne: false
            referencedRelation: "media_assets"
            referencedColumns: ["id"]
          },
        ]
      }
      site_settings: {
        Row: {
          content: NonNullable<Json>
          created_at: string
          id: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          content?: NonNullable<Json>
          created_at?: string
          id?: number
          updated_at?: string
        }
        Update: {
          content?: NonNullable<Json>
          created_at?: string
          id?: number
          updated_at?: string
        }
        Relationships: []
      }
      submissions: {
        Row: {
          audio_path: string | null
          author_name: string
          created_at: string
          id: string
          kind: string
          message: string
          photo_path: string | null
          relation: string
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          audio_path?: string | null
          author_name: string
          created_at?: string
          id?: string
          kind: string
          message: string
          photo_path?: string | null
          relation?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          audio_path?: string | null
          author_name?: string
          created_at?: string
          id?: string
          kind?: string
          message?: string
          photo_path?: string | null
          relation?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      videos: {
        Row: {
          created_at: string
          description: string
          empty_note: string
          id: string
          media_id: string | null
          poster_media_id: string | null
          sort_order: number
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string
          empty_note?: string
          id?: string
          media_id?: string | null
          poster_media_id?: string | null
          sort_order?: number
          status?: string
          title?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string
          empty_note?: string
          id?: string
          media_id?: string | null
          poster_media_id?: string | null
          sort_order?: number
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "videos_media_id_fkey"
            columns: ["media_id"]
            isOneToOne: false
            referencedRelation: "media_assets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "videos_poster_media_id_fkey"
            columns: ["poster_media_id"]
            isOneToOne: false
            referencedRelation: "media_assets"
            referencedColumns: ["id"]
          },
        ]
      }
      wishes: {
        Row: {
          author_name: string
          body: string
          created_at: string
          id: string
          sort_order: number
          source: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author_name: string
          body: string
          created_at?: string
          id?: string
          sort_order?: number
          source?: string
          status?: string
          updated_at?: string
        }
        Update: {
          author_name?: string
          body?: string
          created_at?: string
          id?: string
          sort_order?: number
          source?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      check_quiz_answer: { Args: { _answer: string }; Returns: Json }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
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
