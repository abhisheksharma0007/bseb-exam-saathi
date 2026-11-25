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
      academic_resources: {
        Row: {
          board_code: string
          class_level: number
          created_at: string
          id: string
          is_official: boolean
          kind: string
          medium: string
          publisher: string
          session_label: string | null
          source_url: string
          status: Database["public"]["Enums"]["content_status"]
          subject_name: string | null
          title: string
          updated_at: string
          url: string
          verified_on: string | null
        }
        Insert: {
          board_code: string
          class_level: number
          created_at?: string
          id?: string
          is_official?: boolean
          kind: string
          medium?: string
          publisher: string
          session_label?: string | null
          source_url: string
          status?: Database["public"]["Enums"]["content_status"]
          subject_name?: string | null
          title: string
          updated_at?: string
          url: string
          verified_on?: string | null
        }
        Update: {
          board_code?: string
          class_level?: number
          created_at?: string
          id?: string
          is_official?: boolean
          kind?: string
          medium?: string
          publisher?: string
          session_label?: string | null
          source_url?: string
          status?: Database["public"]["Enums"]["content_status"]
          subject_name?: string | null
          title?: string
          updated_at?: string
          url?: string
          verified_on?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "academic_resources_board_code_fkey"
            columns: ["board_code"]
            isOneToOne: false
            referencedRelation: "education_boards"
            referencedColumns: ["code"]
          },
        ]
      }
      academic_sessions: {
        Row: {
          created_at: string
          id: string
          is_current: boolean
          label: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_current?: boolean
          label: string
        }
        Update: {
          created_at?: string
          id?: string
          is_current?: boolean
          label?: string
        }
        Relationships: []
      }
      account_deletion_requests: {
        Row: {
          created_at: string
          id: string
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      admin_audit_logs: {
        Row: {
          action: string
          actor_id: string
          created_at: string
          details: Json | null
          entity: string | null
          entity_id: string | null
          id: string
        }
        Insert: {
          action: string
          actor_id: string
          created_at?: string
          details?: Json | null
          entity?: string | null
          entity_id?: string | null
          id?: string
        }
        Update: {
          action?: string
          actor_id?: string
          created_at?: string
          details?: Json | null
          entity?: string | null
          entity_id?: string | null
          id?: string
        }
        Relationships: []
      }
      ai_conversations: {
        Row: {
          chapter_id: string | null
          created_at: string
          id: string
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          chapter_id?: string | null
          created_at?: string
          id?: string
          title?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          chapter_id?: string | null
          created_at?: string
          id?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_conversations_chapter_id_fkey"
            columns: ["chapter_id"]
            isOneToOne: false
            referencedRelation: "chapters"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_messages: {
        Row: {
          content: string
          conversation_id: string
          created_at: string
          id: string
          role: string
          user_id: string
        }
        Insert: {
          content: string
          conversation_id: string
          created_at?: string
          id?: string
          role: string
          user_id: string
        }
        Update: {
          content?: string
          conversation_id?: string
          created_at?: string
          id?: string
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "ai_conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_usage_logs: {
        Row: {
          created_at: string
          error: string | null
          feature: string
          id: string
          input_tokens: number | null
          model: string | null
          output_tokens: number | null
          status: string
          user_id: string | null
        }
        Insert: {
          created_at?: string
          error?: string | null
          feature: string
          id?: string
          input_tokens?: number | null
          model?: string | null
          output_tokens?: number | null
          status?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          error?: string | null
          feature?: string
          id?: string
          input_tokens?: number | null
          model?: string | null
          output_tokens?: number | null
          status?: string
          user_id?: string | null
        }
        Relationships: []
      }
      announcement_reads: {
        Row: {
          announcement_id: string
          read_at: string
          user_id: string
        }
        Insert: {
          announcement_id: string
          read_at?: string
          user_id: string
        }
        Update: {
          announcement_id?: string
          read_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "announcement_reads_announcement_id_fkey"
            columns: ["announcement_id"]
            isOneToOne: false
            referencedRelation: "announcements"
            referencedColumns: ["id"]
          },
        ]
      }
      announcements: {
        Row: {
          body: string
          category: string
          created_at: string
          id: string
          is_official: boolean
          publish_at: string
          source_url: string | null
          status: Database["public"]["Enums"]["content_status"]
          target_class: number | null
          target_medium: string | null
          target_stream: string | null
          title: string
        }
        Insert: {
          body: string
          category?: string
          created_at?: string
          id?: string
          is_official?: boolean
          publish_at?: string
          source_url?: string | null
          status?: Database["public"]["Enums"]["content_status"]
          target_class?: number | null
          target_medium?: string | null
          target_stream?: string | null
          title: string
        }
        Update: {
          body?: string
          category?: string
          created_at?: string
          id?: string
          is_official?: boolean
          publish_at?: string
          source_url?: string | null
          status?: Database["public"]["Enums"]["content_status"]
          target_class?: number | null
          target_medium?: string | null
          target_stream?: string | null
          title?: string
        }
        Relationships: []
      }
      app_settings: {
        Row: {
          key: string
          updated_at: string
          value: Json
        }
        Insert: {
          key: string
          updated_at?: string
          value: Json
        }
        Update: {
          key?: string
          updated_at?: string
          value?: Json
        }
        Relationships: []
      }
      bookmarks: {
        Row: {
          created_at: string
          question_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          question_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          question_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "bookmarks_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
        ]
      }
      chapter_progress: {
        Row: {
          chapter_id: string
          completed: boolean
          last_studied_at: string
          user_id: string
        }
        Insert: {
          chapter_id: string
          completed?: boolean
          last_studied_at?: string
          user_id: string
        }
        Update: {
          chapter_id?: string
          completed?: boolean
          last_studied_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chapter_progress_chapter_id_fkey"
            columns: ["chapter_id"]
            isOneToOne: false
            referencedRelation: "chapters"
            referencedColumns: ["id"]
          },
        ]
      }
      chapters: {
        Row: {
          created_at: string
          estimated_minutes: number
          id: string
          is_demo: boolean
          objectives: string | null
          overview: string | null
          sort_order: number
          source_reference: string | null
          status: Database["public"]["Enums"]["content_status"]
          subject_id: string
          title_en: string | null
          title_hi: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          estimated_minutes?: number
          id?: string
          is_demo?: boolean
          objectives?: string | null
          overview?: string | null
          sort_order?: number
          source_reference?: string | null
          status?: Database["public"]["Enums"]["content_status"]
          subject_id: string
          title_en?: string | null
          title_hi: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          estimated_minutes?: number
          id?: string
          is_demo?: boolean
          objectives?: string | null
          overview?: string | null
          sort_order?: number
          source_reference?: string | null
          status?: Database["public"]["Enums"]["content_status"]
          subject_id?: string
          title_en?: string | null
          title_hi?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "chapters_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
        ]
      }
      content_reports: {
        Row: {
          content_id: string | null
          content_type: string
          created_at: string
          excerpt: string
          id: string
          reason: string
          status: string
          user_id: string
        }
        Insert: {
          content_id?: string | null
          content_type: string
          created_at?: string
          excerpt?: string
          id?: string
          reason: string
          status?: string
          user_id: string
        }
        Update: {
          content_id?: string | null
          content_type?: string
          created_at?: string
          excerpt?: string
          id?: string
          reason?: string
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      content_versions: {
        Row: {
          changed_by: string | null
          created_at: string
          entity: string
          entity_id: string
          id: string
          snapshot: Json
        }
        Insert: {
          changed_by?: string | null
          created_at?: string
          entity: string
          entity_id: string
          id?: string
          snapshot: Json
        }
        Update: {
          changed_by?: string | null
          created_at?: string
          entity?: string
          entity_id?: string
          id?: string
          snapshot?: Json
        }
        Relationships: []
      }
      education_boards: {
        Row: {
          code: string
          is_active: boolean
          name_en: string
          name_hi: string
          region: string
          sort_order: number
        }
        Insert: {
          code: string
          is_active?: boolean
          name_en: string
          name_hi: string
          region?: string
          sort_order?: number
        }
        Update: {
          code?: string
          is_active?: boolean
          name_en?: string
          name_hi?: string
          region?: string
          sort_order?: number
        }
        Relationships: []
      }
      flashcards: {
        Row: {
          back: string
          chapter_id: string
          created_at: string
          front: string
          id: string
          is_demo: boolean
          status: Database["public"]["Enums"]["content_status"]
        }
        Insert: {
          back: string
          chapter_id: string
          created_at?: string
          front: string
          id?: string
          is_demo?: boolean
          status?: Database["public"]["Enums"]["content_status"]
        }
        Update: {
          back?: string
          chapter_id?: string
          created_at?: string
          front?: string
          id?: string
          is_demo?: boolean
          status?: Database["public"]["Enums"]["content_status"]
        }
        Relationships: [
          {
            foreignKeyName: "flashcards_chapter_id_fkey"
            columns: ["chapter_id"]
            isOneToOne: false
            referencedRelation: "chapters"
            referencedColumns: ["id"]
          },
        ]
      }
      mistakes: {
        Row: {
          chapter_id: string | null
          created_at: string
          error_type: string | null
          id: string
          last_wrong_at: string
          note: string | null
          question_id: string
          resolved: boolean
          resolved_at: string | null
          subject_id: string | null
          user_id: string
          wrong_count: number
        }
        Insert: {
          chapter_id?: string | null
          created_at?: string
          error_type?: string | null
          id?: string
          last_wrong_at?: string
          note?: string | null
          question_id: string
          resolved?: boolean
          resolved_at?: string | null
          subject_id?: string | null
          user_id: string
          wrong_count?: number
        }
        Update: {
          chapter_id?: string | null
          created_at?: string
          error_type?: string | null
          id?: string
          last_wrong_at?: string
          note?: string | null
          question_id?: string
          resolved?: boolean
          resolved_at?: string | null
          subject_id?: string | null
          user_id?: string
          wrong_count?: number
        }
        Relationships: [
          {
            foreignKeyName: "mistakes_chapter_fk"
            columns: ["chapter_id"]
            isOneToOne: false
            referencedRelation: "chapters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mistakes_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
        ]
      }
      notes: {
        Row: {
          body: string
          chapter_id: string
          created_at: string
          created_by: string | null
          id: string
          is_demo: boolean
          kind: string
          medium: string
          pdf_url: string | null
          publish_at: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          source_reference: string | null
          status: Database["public"]["Enums"]["content_status"]
          title: string
          updated_at: string
        }
        Insert: {
          body?: string
          chapter_id: string
          created_at?: string
          created_by?: string | null
          id?: string
          is_demo?: boolean
          kind?: string
          medium?: string
          pdf_url?: string | null
          publish_at?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          source_reference?: string | null
          status?: Database["public"]["Enums"]["content_status"]
          title: string
          updated_at?: string
        }
        Update: {
          body?: string
          chapter_id?: string
          created_at?: string
          created_by?: string | null
          id?: string
          is_demo?: boolean
          kind?: string
          medium?: string
          pdf_url?: string | null
          publish_at?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          source_reference?: string | null
          status?: Database["public"]["Enums"]["content_status"]
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "notes_chapter_id_fkey"
            columns: ["chapter_id"]
            isOneToOne: false
            referencedRelation: "chapters"
            referencedColumns: ["id"]
          },
        ]
      }
      plans: {
        Row: {
          code: string
          created_at: string
          daily_ai_limit: number
          daily_mcq_limit: number | null
          features: Json
          id: string
          is_active: boolean
          name: string
          price_inr: number
          sort_order: number
          validity_days: number | null
        }
        Insert: {
          code: string
          created_at?: string
          daily_ai_limit?: number
          daily_mcq_limit?: number | null
          features?: Json
          id?: string
          is_active?: boolean
          name: string
          price_inr?: number
          sort_order?: number
          validity_days?: number | null
        }
        Update: {
          code?: string
          created_at?: string
          daily_ai_limit?: number
          daily_mcq_limit?: number | null
          features?: Json
          id?: string
          is_active?: boolean
          name?: string
          price_inr?: number
          sort_order?: number
          validity_days?: number | null
        }
        Relationships: []
      }
      practice_answers: {
        Row: {
          chapter_id: string | null
          created_at: string
          id: string
          is_correct: boolean
          question_id: string
          selected_index: number
          subject_id: string | null
          user_id: string
        }
        Insert: {
          chapter_id?: string | null
          created_at?: string
          id?: string
          is_correct: boolean
          question_id: string
          selected_index: number
          subject_id?: string | null
          user_id: string
        }
        Update: {
          chapter_id?: string | null
          created_at?: string
          id?: string
          is_correct?: boolean
          question_id?: string
          selected_index?: number
          subject_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "practice_answers_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          board_code: string
          class_level: number | null
          created_at: string
          current_streak: number
          daily_goal_minutes: number
          deletion_requested_at: string | null
          full_name: string
          id: string
          is_suspended: boolean
          last_active_date: string | null
          leaderboard_visible: boolean
          medium: string
          mobile: string | null
          onboarded: boolean
          session_label: string | null
          stream: string | null
          updated_at: string
          xp: number
        }
        Insert: {
          avatar_url?: string | null
          board_code?: string
          class_level?: number | null
          created_at?: string
          current_streak?: number
          daily_goal_minutes?: number
          deletion_requested_at?: string | null
          full_name?: string
          id: string
          is_suspended?: boolean
          last_active_date?: string | null
          leaderboard_visible?: boolean
          medium?: string
          mobile?: string | null
          onboarded?: boolean
          session_label?: string | null
          stream?: string | null
          updated_at?: string
          xp?: number
        }
        Update: {
          avatar_url?: string | null
          board_code?: string
          class_level?: number | null
          created_at?: string
          current_streak?: number
          daily_goal_minutes?: number
          deletion_requested_at?: string | null
          full_name?: string
          id?: string
          is_suspended?: boolean
          last_active_date?: string | null
          leaderboard_visible?: boolean
          medium?: string
          mobile?: string | null
          onboarded?: boolean
          session_label?: string | null
          stream?: string | null
          updated_at?: string
          xp?: number
        }
        Relationships: [
          {
            foreignKeyName: "profiles_board_code_fkey"
            columns: ["board_code"]
            isOneToOne: false
            referencedRelation: "education_boards"
            referencedColumns: ["code"]
          },
        ]
      }
      question_reports: {
        Row: {
          created_at: string
          id: string
          question_id: string
          reason: string
          status: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          question_id: string
          reason: string
          status?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          question_id?: string
          reason?: string
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "question_reports_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
        ]
      }
      questions: {
        Row: {
          chapter_id: string | null
          correct_index: number | null
          created_at: string
          created_by: string | null
          deleted_at: string | null
          difficulty: string
          explanation: string | null
          fingerprint: string | null
          id: string
          is_vvi: boolean
          marks: number
          medium: string
          model_answer: string | null
          options: Json
          qtype: string
          question_text: string
          reviewed_at: string | null
          reviewed_by: string | null
          source_reference: string | null
          source_type: Database["public"]["Enums"]["question_source_type"]
          status: Database["public"]["Enums"]["content_status"]
          subject_id: string
          topic_id: string | null
          updated_at: string
          year: number | null
        }
        Insert: {
          chapter_id?: string | null
          correct_index?: number | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          difficulty?: string
          explanation?: string | null
          fingerprint?: string | null
          id?: string
          is_vvi?: boolean
          marks?: number
          medium?: string
          model_answer?: string | null
          options?: Json
          qtype?: string
          question_text: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          source_reference?: string | null
          source_type?: Database["public"]["Enums"]["question_source_type"]
          status?: Database["public"]["Enums"]["content_status"]
          subject_id: string
          topic_id?: string | null
          updated_at?: string
          year?: number | null
        }
        Update: {
          chapter_id?: string | null
          correct_index?: number | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          difficulty?: string
          explanation?: string | null
          fingerprint?: string | null
          id?: string
          is_vvi?: boolean
          marks?: number
          medium?: string
          model_answer?: string | null
          options?: Json
          qtype?: string
          question_text?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          source_reference?: string | null
          source_type?: Database["public"]["Enums"]["question_source_type"]
          status?: Database["public"]["Enums"]["content_status"]
          subject_id?: string
          topic_id?: string | null
          updated_at?: string
          year?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "questions_chapter_id_fkey"
            columns: ["chapter_id"]
            isOneToOne: false
            referencedRelation: "chapters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "questions_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "questions_topic_id_fkey"
            columns: ["topic_id"]
            isOneToOne: false
            referencedRelation: "topics"
            referencedColumns: ["id"]
          },
        ]
      }
      revision_items: {
        Row: {
          chapter_id: string | null
          created_at: string
          due_at: string
          last_reviewed_at: string | null
          question_id: string
          stage: number
          user_id: string
        }
        Insert: {
          chapter_id?: string | null
          created_at?: string
          due_at?: string
          last_reviewed_at?: string | null
          question_id: string
          stage?: number
          user_id: string
        }
        Update: {
          chapter_id?: string | null
          created_at?: string
          due_at?: string
          last_reviewed_at?: string | null
          question_id?: string
          stage?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "revision_chapter_fk"
            columns: ["chapter_id"]
            isOneToOne: false
            referencedRelation: "chapters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "revision_items_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
        ]
      }
      study_tasks: {
        Row: {
          chapter_id: string | null
          created_at: string
          done: boolean
          due_date: string
          id: string
          title: string
          user_id: string
        }
        Insert: {
          chapter_id?: string | null
          created_at?: string
          done?: boolean
          due_date?: string
          id?: string
          title: string
          user_id: string
        }
        Update: {
          chapter_id?: string | null
          created_at?: string
          done?: boolean
          due_date?: string
          id?: string
          title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "study_tasks_chapter_id_fkey"
            columns: ["chapter_id"]
            isOneToOne: false
            referencedRelation: "chapters"
            referencedColumns: ["id"]
          },
        ]
      }
      subjects: {
        Row: {
          board_code: string
          class_level: number
          created_at: string
          curriculum_url: string | null
          icon: string | null
          id: string
          is_active: boolean
          name_en: string
          name_hi: string
          sort_order: number
          stream: string | null
          updated_at: string
        }
        Insert: {
          board_code?: string
          class_level: number
          created_at?: string
          curriculum_url?: string | null
          icon?: string | null
          id?: string
          is_active?: boolean
          name_en: string
          name_hi: string
          sort_order?: number
          stream?: string | null
          updated_at?: string
        }
        Update: {
          board_code?: string
          class_level?: number
          created_at?: string
          curriculum_url?: string | null
          icon?: string | null
          id?: string
          is_active?: boolean
          name_en?: string
          name_hi?: string
          sort_order?: number
          stream?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "subjects_board_code_fkey"
            columns: ["board_code"]
            isOneToOne: false
            referencedRelation: "education_boards"
            referencedColumns: ["code"]
          },
        ]
      }
      subscriptions: {
        Row: {
          created_at: string
          ends_at: string | null
          id: string
          plan_id: string
          starts_at: string
          status: string
          user_id: string
        }
        Insert: {
          created_at?: string
          ends_at?: string | null
          id?: string
          plan_id: string
          starts_at?: string
          status?: string
          user_id: string
        }
        Update: {
          created_at?: string
          ends_at?: string | null
          id?: string
          plan_id?: string
          starts_at?: string
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscriptions_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "plans"
            referencedColumns: ["id"]
          },
        ]
      }
      support_tickets: {
        Row: {
          admin_reply: string | null
          category: string
          created_at: string
          id: string
          message: string
          status: string
          subject: string
          updated_at: string
          user_id: string
        }
        Insert: {
          admin_reply?: string | null
          category?: string
          created_at?: string
          id?: string
          message: string
          status?: string
          subject: string
          updated_at?: string
          user_id: string
        }
        Update: {
          admin_reply?: string | null
          category?: string
          created_at?: string
          id?: string
          message?: string
          status?: string
          subject?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      test_answers: {
        Row: {
          attempt_id: string
          id: string
          is_correct: boolean | null
          question_id: string
          selected_index: number | null
        }
        Insert: {
          attempt_id: string
          id?: string
          is_correct?: boolean | null
          question_id: string
          selected_index?: number | null
        }
        Update: {
          attempt_id?: string
          id?: string
          is_correct?: boolean | null
          question_id?: string
          selected_index?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "test_answers_attempt_id_fkey"
            columns: ["attempt_id"]
            isOneToOne: false
            referencedRelation: "test_attempts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "test_answers_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
        ]
      }
      test_attempts: {
        Row: {
          correct: number | null
          created_at: string
          id: string
          incorrect: number | null
          score: number | null
          started_at: string
          submitted_at: string | null
          test_id: string
          total: number | null
          unattempted: number | null
          user_id: string
        }
        Insert: {
          correct?: number | null
          created_at?: string
          id?: string
          incorrect?: number | null
          score?: number | null
          started_at?: string
          submitted_at?: string | null
          test_id: string
          total?: number | null
          unattempted?: number | null
          user_id: string
        }
        Update: {
          correct?: number | null
          created_at?: string
          id?: string
          incorrect?: number | null
          score?: number | null
          started_at?: string
          submitted_at?: string | null
          test_id?: string
          total?: number | null
          unattempted?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "test_attempts_test_id_fkey"
            columns: ["test_id"]
            isOneToOne: false
            referencedRelation: "tests"
            referencedColumns: ["id"]
          },
        ]
      }
      test_questions: {
        Row: {
          question_id: string
          sort_order: number
          test_id: string
        }
        Insert: {
          question_id: string
          sort_order?: number
          test_id: string
        }
        Update: {
          question_id?: string
          sort_order?: number
          test_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "test_questions_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "test_questions_test_id_fkey"
            columns: ["test_id"]
            isOneToOne: false
            referencedRelation: "tests"
            referencedColumns: ["id"]
          },
        ]
      }
      tests: {
        Row: {
          board_code: string
          class_level: number
          created_at: string
          description: string | null
          duration_minutes: number
          id: string
          is_demo: boolean
          marks_per_question: number
          max_attempts: number
          negative_marks: number
          starts_at: string | null
          status: Database["public"]["Enums"]["content_status"]
          stream: string | null
          subject_id: string | null
          test_type: string
          title: string
          updated_at: string
        }
        Insert: {
          board_code?: string
          class_level: number
          created_at?: string
          description?: string | null
          duration_minutes?: number
          id?: string
          is_demo?: boolean
          marks_per_question?: number
          max_attempts?: number
          negative_marks?: number
          starts_at?: string | null
          status?: Database["public"]["Enums"]["content_status"]
          stream?: string | null
          subject_id?: string | null
          test_type?: string
          title: string
          updated_at?: string
        }
        Update: {
          board_code?: string
          class_level?: number
          created_at?: string
          description?: string | null
          duration_minutes?: number
          id?: string
          is_demo?: boolean
          marks_per_question?: number
          max_attempts?: number
          negative_marks?: number
          starts_at?: string | null
          status?: Database["public"]["Enums"]["content_status"]
          stream?: string | null
          subject_id?: string | null
          test_type?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "tests_board_code_fkey"
            columns: ["board_code"]
            isOneToOne: false
            referencedRelation: "education_boards"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "tests_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
        ]
      }
      topics: {
        Row: {
          chapter_id: string
          created_at: string
          id: string
          sort_order: number
          title: string
        }
        Insert: {
          chapter_id: string
          created_at?: string
          id?: string
          sort_order?: number
          title: string
        }
        Update: {
          chapter_id?: string
          created_at?: string
          id?: string
          sort_order?: number
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "topics_chapter_id_fkey"
            columns: ["chapter_id"]
            isOneToOne: false
            referencedRelation: "chapters"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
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
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      adaptive_questions: {
        Args: { _chapter_id?: string; _n?: number; _subject_ids: string[] }
        Returns: {
          id: string
          reason: string
        }[]
      }
      admin_insights: {
        Args: { _class?: number; _days?: number }
        Returns: Json
      }
      admin_question_answers: {
        Args: { _ids: string[] }
        Returns: {
          correct_index: number
          explanation: string
          id: string
        }[]
      }
      attempt_review: {
        Args: { _attempt_id: string }
        Returns: {
          chapter_id: string
          correct_index: number
          explanation: string
          options: Json
          question_id: string
          question_text: string
          selected_index: number
        }[]
      }
      bump_activity: { Args: { _uid: string; _xp: number }; Returns: undefined }
      can_write_student_data: { Args: never; Returns: boolean }
      chapter_mastery: {
        Args: { _uid?: string }
        Returns: {
          answered: number
          chapter_id: string
          correct: number
          mastery: number
          subject_id: string
        }[]
      }
      check_answer: {
        Args: { _question_id: string; _selected: number }
        Returns: Json
      }
      deletion_owned_files: {
        Args: { _user_id: string }
        Returns: {
          bucket_id: string
          name: string
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_content_staff: { Args: { _user_id: string }; Returns: boolean }
      is_staff: { Args: { _user_id: string }; Returns: boolean }
      leaderboard: {
        Args: { _class: number }
        Returns: {
          display_name: string
          rank: number
          streak: number
          xp: number
        }[]
      }
      purge_student_data: { Args: { _user_id: string }; Returns: undefined }
      readiness: { Args: { _uid?: string }; Returns: Json }
      request_account_deletion: { Args: never; Returns: string }
      start_test: { Args: { _test_id: string }; Returns: string }
      submit_test: {
        Args: { _answers: Json; _attempt_id: string }
        Returns: Json
      }
    }
    Enums: {
      app_role:
        | "super_admin"
        | "content_admin"
        | "question_editor"
        | "support_admin"
        | "student"
      content_status:
        | "draft"
        | "under_review"
        | "verified"
        | "published"
        | "rejected"
        | "archived"
      question_source_type:
        | "official_pyq"
        | "official_model"
        | "practice"
        | "ai_generated"
        | "demo"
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
      app_role: [
        "super_admin",
        "content_admin",
        "question_editor",
        "support_admin",
        "student",
      ],
      content_status: [
        "draft",
        "under_review",
        "verified",
        "published",
        "rejected",
        "archived",
      ],
      question_source_type: [
        "official_pyq",
        "official_model",
        "practice",
        "ai_generated",
        "demo",
      ],
    },
  },
} as const
