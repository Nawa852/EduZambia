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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      achievement_certificates: {
        Row: {
          academic_year: number
          batch_id: string
          certificate_number: string
          class_name: string
          id: string
          issued_at: string
          issuer_id: string
          issuer_name: string
          learner_name: string
          percent: number
          revocation_reason: string | null
          revoked_at: string | null
          school_id: string
          school_name: string
          student_id: string
          subject: string
          template_version: number
          term: string
        }
        ComputedFields: never
        Insert: {
          academic_year: number
          batch_id: string
          certificate_number?: string
          class_name: string
          id?: string
          issued_at?: string
          issuer_id: string
          issuer_name: string
          learner_name: string
          percent: number
          revocation_reason?: string | null
          revoked_at?: string | null
          school_id: string
          school_name: string
          student_id: string
          subject: string
          template_version?: number
          term: string
        }
        Update: {
          academic_year?: number
          batch_id?: string
          certificate_number?: string
          class_name?: string
          id?: string
          issued_at?: string
          issuer_id?: string
          issuer_name?: string
          learner_name?: string
          percent?: number
          revocation_reason?: string | null
          revoked_at?: string | null
          school_id?: string
          school_name?: string
          student_id?: string
          subject?: string
          template_version?: number
          term?: string
        }
        Relationships: [
          {
            foreignKeyName: "achievement_certificates_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "result_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "achievement_certificates_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      admin_users: {
        Row: {
          created_at: string
          id: string
          note: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          note?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          note?: string | null
          user_id?: string
        }
        Relationships: []
      }
      apprenticeships: {
        Row: {
          company_name: string | null
          created_at: string
          description: string | null
          duration_weeks: number | null
          id: string
          posted_by: string
          province: string | null
          skill_category: string
          status: string
          title: string
        }
        ComputedFields: never
        Insert: {
          company_name?: string | null
          created_at?: string
          description?: string | null
          duration_weeks?: number | null
          id?: string
          posted_by: string
          province?: string | null
          skill_category: string
          status?: string
          title: string
        }
        Update: {
          company_name?: string | null
          created_at?: string
          description?: string | null
          duration_weeks?: number | null
          id?: string
          posted_by?: string
          province?: string | null
          skill_category?: string
          status?: string
          title?: string
        }
        Relationships: []
      }
      assessment_attempts: {
        Row: {
          answers: NonNullable<Json>
          assessment_id: string
          attempt_number: number
          completed_at: string | null
          earned_points: number | null
          feedback_viewed: boolean
          id: string
          passed: boolean | null
          score: number | null
          started_at: string
          time_spent_minutes: number | null
          total_points: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          answers?: NonNullable<Json>
          assessment_id: string
          attempt_number?: number
          completed_at?: string | null
          earned_points?: number | null
          feedback_viewed?: boolean
          id?: string
          passed?: boolean | null
          score?: number | null
          started_at?: string
          time_spent_minutes?: number | null
          total_points?: number | null
          user_id: string
        }
        Update: {
          answers?: NonNullable<Json>
          assessment_id?: string
          attempt_number?: number
          completed_at?: string | null
          earned_points?: number | null
          feedback_viewed?: boolean
          id?: string
          passed?: boolean | null
          score?: number | null
          started_at?: string
          time_spent_minutes?: number | null
          total_points?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "assessment_attempts_assessment_id_fkey"
            columns: ["assessment_id"]
            isOneToOne: false
            referencedRelation: "course_assessments"
            referencedColumns: ["id"]
          },
        ]
      }
      assessment_questions: {
        Row: {
          assessment_id: string
          correct_answer: string
          created_at: string
          difficulty_level: string
          explanation: string | null
          id: string
          options: Json | null
          order_index: number
          points: number
          question_text: string
          question_type: string
        }
        ComputedFields: never
        Insert: {
          assessment_id: string
          correct_answer: string
          created_at?: string
          difficulty_level?: string
          explanation?: string | null
          id?: string
          options?: Json | null
          order_index?: number
          points?: number
          question_text: string
          question_type?: string
        }
        Update: {
          assessment_id?: string
          correct_answer?: string
          created_at?: string
          difficulty_level?: string
          explanation?: string | null
          id?: string
          options?: Json | null
          order_index?: number
          points?: number
          question_text?: string
          question_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "assessment_questions_assessment_id_fkey"
            columns: ["assessment_id"]
            isOneToOne: false
            referencedRelation: "course_assessments"
            referencedColumns: ["id"]
          },
        ]
      }
      assignments: {
        Row: {
          course_id: string
          created_at: string
          created_by: string | null
          description: string | null
          due_date: string | null
          id: string
          max_score: number
          title: string
        }
        ComputedFields: never
        Insert: {
          course_id: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          due_date?: string | null
          id?: string
          max_score?: number
          title: string
        }
        Update: {
          course_id?: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          due_date?: string | null
          id?: string
          max_score?: number
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "assignments_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      attendance: {
        Row: {
          course_id: string | null
          created_at: string
          date: string
          id: string
          recorded_by: string | null
          status: string
          student_id: string
        }
        ComputedFields: never
        Insert: {
          course_id?: string | null
          created_at?: string
          date?: string
          id?: string
          recorded_by?: string | null
          status?: string
          student_id: string
        }
        Update: {
          course_id?: string | null
          created_at?: string
          date?: string
          id?: string
          recorded_by?: string | null
          status?: string
          student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "attendance_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_logs: {
        Row: {
          action: string
          created_at: string
          entity_id: string | null
          entity_type: string
          id: string
          metadata: Json | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          entity_id?: string | null
          entity_type: string
          id?: string
          metadata?: Json | null
          user_id: string
        }
        Update: {
          action?: string
          created_at?: string
          entity_id?: string | null
          entity_type?: string
          id?: string
          metadata?: Json | null
          user_id?: string
        }
        Relationships: []
      }
      badges: {
        Row: {
          category: string
          condition_type: string
          condition_value: number
          created_at: string
          description: string | null
          icon: string
          id: string
          name: string
          xp_reward: number
        }
        ComputedFields: never
        Insert: {
          category?: string
          condition_type: string
          condition_value?: number
          created_at?: string
          description?: string | null
          icon?: string
          id?: string
          name: string
          xp_reward?: number
        }
        Update: {
          category?: string
          condition_type?: string
          condition_value?: number
          created_at?: string
          description?: string | null
          icon?: string
          id?: string
          name?: string
          xp_reward?: number
        }
        Relationships: []
      }
      bookmarks: {
        Row: {
          created_at: string
          id: string
          item_id: string
          item_type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          item_id: string
          item_type: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          item_id?: string
          item_type?: string
          user_id?: string
        }
        Relationships: []
      }
      business_milestones: {
        Row: {
          completed: boolean | null
          completed_at: string | null
          created_at: string
          id: string
          order_index: number | null
          title: string
          user_id: string
          venture_id: string | null
        }
        ComputedFields: never
        Insert: {
          completed?: boolean | null
          completed_at?: string | null
          created_at?: string
          id?: string
          order_index?: number | null
          title: string
          user_id: string
          venture_id?: string | null
        }
        Update: {
          completed?: boolean | null
          completed_at?: string | null
          created_at?: string
          id?: string
          order_index?: number | null
          title?: string
          user_id?: string
          venture_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "business_milestones_venture_id_fkey"
            columns: ["venture_id"]
            isOneToOne: false
            referencedRelation: "ventures"
            referencedColumns: ["id"]
          },
        ]
      }
      certificates: {
        Row: {
          certificate_number: string
          course_id: string | null
          id: string
          issued_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          certificate_number?: string
          course_id?: string | null
          id?: string
          issued_at?: string
          user_id: string
        }
        Update: {
          certificate_number?: string
          course_id?: string | null
          id?: string
          issued_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "certificates_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_members: {
        Row: {
          id: string
          joined_at: string
          room_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          joined_at?: string
          room_id: string
          user_id: string
        }
        Update: {
          id?: string
          joined_at?: string
          room_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_members_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "chat_rooms"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_rooms: {
        Row: {
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          is_group: boolean
          name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          is_group?: boolean
          name: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          is_group?: boolean
          name?: string
        }
        Relationships: []
      }
      class_announcements: {
        Row: {
          content: string | null
          course_id: string
          created_at: string
          id: string
          priority: string | null
          teacher_id: string
          title: string
        }
        ComputedFields: never
        Insert: {
          content?: string | null
          course_id: string
          created_at?: string
          id?: string
          priority?: string | null
          teacher_id: string
          title: string
        }
        Update: {
          content?: string | null
          course_id?: string
          created_at?: string
          id?: string
          priority?: string | null
          teacher_id?: string
          title?: string
        }
        Relationships: []
      }
      class_enrollments: {
        Row: {
          class_id: string
          created_at: string
          id: string
          status: string
          student_id: string
        }
        ComputedFields: never
        Insert: {
          class_id: string
          created_at?: string
          id?: string
          status?: string
          student_id: string
        }
        Update: {
          class_id?: string
          created_at?: string
          id?: string
          status?: string
          student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "class_enrollments_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
        ]
      }
      class_invites: {
        Row: {
          class_id: string
          created_at: string
          email: string
          full_name: string | null
          id: string
          invited_by: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          class_id: string
          created_at?: string
          email: string
          full_name?: string | null
          id?: string
          invited_by?: string
          status?: string
          updated_at?: string
        }
        Update: {
          class_id?: string
          created_at?: string
          email?: string
          full_name?: string | null
          id?: string
          invited_by?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "class_invites_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
        ]
      }
      class_register_attendance: {
        Row: {
          date: string
          id: string
          note: string
          recorded_by: string
          register_student_id: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          date?: string
          id?: string
          note?: string
          recorded_by: string
          register_student_id: string
          status: string
          updated_at?: string
        }
        Update: {
          date?: string
          id?: string
          note?: string
          recorded_by?: string
          register_student_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "class_register_attendance_register_student_id_fkey"
            columns: ["register_student_id"]
            isOneToOne: false
            referencedRelation: "class_register_students"
            referencedColumns: ["id"]
          },
        ]
      }
      class_register_audit: {
        Row: {
          action: string
          actor_id: string | null
          class_id: string
          created_at: string
          detail: NonNullable<Json>
          id: string
          register_student_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          class_id: string
          created_at?: string
          detail?: NonNullable<Json>
          id?: string
          register_student_id: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          class_id?: string
          created_at?: string
          detail?: NonNullable<Json>
          id?: string
          register_student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "class_register_audit_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "class_register_audit_register_student_id_fkey"
            columns: ["register_student_id"]
            isOneToOne: false
            referencedRelation: "class_register_students"
            referencedColumns: ["id"]
          },
        ]
      }
      class_register_students: {
        Row: {
          active: boolean
          address: string
          admission_number: string
          class_id: string
          created_at: string
          date_of_birth: string | null
          full_name: string
          guardian_name: string
          guardian_phone: string
          id: string
          sex: string
          student_id: string | null
          support_notes: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          address?: string
          admission_number?: string
          class_id: string
          created_at?: string
          date_of_birth?: string | null
          full_name: string
          guardian_name?: string
          guardian_phone?: string
          id?: string
          sex?: string
          student_id?: string | null
          support_notes?: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          address?: string
          admission_number?: string
          class_id?: string
          created_at?: string
          date_of_birth?: string | null
          full_name?: string
          guardian_name?: string
          guardian_phone?: string
          id?: string
          sex?: string
          student_id?: string | null
          support_notes?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "class_register_students_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "class_register_students_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      classes: {
        Row: {
          archived: boolean
          color: string | null
          created_at: string
          description: string | null
          grade: string | null
          id: string
          join_code: string | null
          name: string
          room: string | null
          schedule: Json | null
          subject: string | null
          teacher_id: string
          term: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          archived?: boolean
          color?: string | null
          created_at?: string
          description?: string | null
          grade?: string | null
          id?: string
          join_code?: string | null
          name: string
          room?: string | null
          schedule?: Json | null
          subject?: string | null
          teacher_id: string
          term?: string | null
          updated_at?: string
        }
        Update: {
          archived?: boolean
          color?: string | null
          created_at?: string
          description?: string | null
          grade?: string | null
          id?: string
          join_code?: string | null
          name?: string
          room?: string | null
          schedule?: Json | null
          subject?: string | null
          teacher_id?: string
          term?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      clinical_cases: {
        Row: {
          accuracy_score: number | null
          body_system: string | null
          condition: string
          created_at: string
          diagnosis: string | null
          id: string
          notes: string | null
          outcome: string | null
          patient_summary: string | null
          presenting_complaint: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          accuracy_score?: number | null
          body_system?: string | null
          condition: string
          created_at?: string
          diagnosis?: string | null
          id?: string
          notes?: string | null
          outcome?: string | null
          patient_summary?: string | null
          presenting_complaint?: string | null
          user_id: string
        }
        Update: {
          accuracy_score?: number | null
          body_system?: string | null
          condition?: string
          created_at?: string
          diagnosis?: string | null
          id?: string
          notes?: string | null
          outcome?: string | null
          patient_summary?: string | null
          presenting_complaint?: string | null
          user_id?: string
        }
        Relationships: []
      }
      clinical_rotations: {
        Row: {
          created_at: string
          end_date: string | null
          id: string
          notes: string | null
          rotation_name: string
          start_date: string | null
          status: string | null
          supervisor_name: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          end_date?: string | null
          id?: string
          notes?: string | null
          rotation_name: string
          start_date?: string | null
          status?: string | null
          supervisor_name?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          end_date?: string | null
          id?: string
          notes?: string | null
          rotation_name?: string
          start_date?: string | null
          status?: string | null
          supervisor_name?: string | null
          user_id?: string
        }
        Relationships: []
      }
      collaboration_sessions: {
        Row: {
          content_data: Json | null
          created_at: string
          created_by: string
          id: string
          is_active: boolean
          participants: string[] | null
          session_type: string
          subject: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          content_data?: Json | null
          created_at?: string
          created_by: string
          id?: string
          is_active?: boolean
          participants?: string[] | null
          session_type?: string
          subject?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          content_data?: Json | null
          created_at?: string
          created_by?: string
          id?: string
          is_active?: boolean
          participants?: string[] | null
          session_type?: string
          subject?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      communication_logs: {
        Row: {
          communication_type: string | null
          created_at: string
          id: string
          notes: string | null
          parent_id: string
          student_id: string | null
          subject: string
          teacher_id: string
        }
        ComputedFields: never
        Insert: {
          communication_type?: string | null
          created_at?: string
          id?: string
          notes?: string | null
          parent_id: string
          student_id?: string | null
          subject: string
          teacher_id: string
        }
        Update: {
          communication_type?: string | null
          created_at?: string
          id?: string
          notes?: string | null
          parent_id?: string
          student_id?: string | null
          subject?: string
          teacher_id?: string
        }
        Relationships: []
      }
      community_activity: {
        Row: {
          action: string
          created_at: string
          entity_id: string | null
          entity_type: string | null
          id: string
          metadata: NonNullable<Json>
          user_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          entity_id?: string | null
          entity_type?: string | null
          id?: string
          metadata?: NonNullable<Json>
          user_id: string
        }
        Update: {
          action?: string
          created_at?: string
          entity_id?: string | null
          entity_type?: string | null
          id?: string
          metadata?: NonNullable<Json>
          user_id?: string
        }
        Relationships: []
      }
      community_contributions: {
        Row: {
          body: string | null
          created_at: string
          grade_level: string | null
          id: string
          kind: string
          link_url: string | null
          resource_id: string | null
          status: string
          subject: string | null
          tags: string[]
          title: string
          updated_at: string
          user_id: string
          view_count: number
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          created_at?: string
          grade_level?: string | null
          id?: string
          kind?: string
          link_url?: string | null
          resource_id?: string | null
          status?: string
          subject?: string | null
          tags?: string[]
          title: string
          updated_at?: string
          user_id: string
          view_count?: number
        }
        Update: {
          body?: string | null
          created_at?: string
          grade_level?: string | null
          id?: string
          kind?: string
          link_url?: string | null
          resource_id?: string | null
          status?: string
          subject?: string | null
          tags?: string[]
          title?: string
          updated_at?: string
          user_id?: string
          view_count?: number
        }
        Relationships: [
          {
            foreignKeyName: "community_contributions_resource_id_fkey"
            columns: ["resource_id"]
            isOneToOne: false
            referencedRelation: "resource_repository"
            referencedColumns: ["id"]
          },
        ]
      }
      community_events: {
        Row: {
          created_at: string
          created_by: string
          description: string | null
          end_date: string | null
          event_date: string
          event_type: string
          grade_level: string | null
          id: string
          is_virtual: boolean
          location: string | null
          max_attendees: number | null
          meeting_link: string | null
          subject: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          description?: string | null
          end_date?: string | null
          event_date: string
          event_type?: string
          grade_level?: string | null
          id?: string
          is_virtual?: boolean
          location?: string | null
          max_attendees?: number | null
          meeting_link?: string | null
          subject?: string | null
          title: string
        }
        Update: {
          created_at?: string
          created_by?: string
          description?: string | null
          end_date?: string | null
          event_date?: string
          event_type?: string
          grade_level?: string | null
          id?: string
          is_virtual?: boolean
          location?: string | null
          max_attendees?: number | null
          meeting_link?: string | null
          subject?: string | null
          title?: string
        }
        Relationships: []
      }
      community_pages: {
        Row: {
          avatar_url: string | null
          bio: string | null
          cover_url: string | null
          created_at: string
          follower_count: number
          handle: string
          id: string
          is_published: boolean
          is_verified: boolean
          location: string | null
          name: string
          owner_id: string
          page_type: string
          subjects: string[]
          updated_at: string
          website_url: string | null
          youtube_url: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          cover_url?: string | null
          created_at?: string
          follower_count?: number
          handle: string
          id?: string
          is_published?: boolean
          is_verified?: boolean
          location?: string | null
          name: string
          owner_id: string
          page_type?: string
          subjects?: string[]
          updated_at?: string
          website_url?: string | null
          youtube_url?: string | null
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          cover_url?: string | null
          created_at?: string
          follower_count?: number
          handle?: string
          id?: string
          is_published?: boolean
          is_verified?: boolean
          location?: string | null
          name?: string
          owner_id?: string
          page_type?: string
          subjects?: string[]
          updated_at?: string
          website_url?: string | null
          youtube_url?: string | null
        }
        Relationships: []
      }
      contribution_votes: {
        Row: {
          contribution_id: string
          created_at: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          contribution_id: string
          created_at?: string
          id?: string
          user_id: string
        }
        Update: {
          contribution_id?: string
          created_at?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "contribution_votes_contribution_id_fkey"
            columns: ["contribution_id"]
            isOneToOne: false
            referencedRelation: "community_contributions"
            referencedColumns: ["id"]
          },
        ]
      }
      course_assessments: {
        Row: {
          assessment_type: string
          course_id: string
          created_at: string
          id: string
          instructions: string | null
          is_active: boolean
          lesson_id: string | null
          pass_threshold: number
          question_count: number
          time_limit_minutes: number | null
          title: string
        }
        ComputedFields: never
        Insert: {
          assessment_type?: string
          course_id: string
          created_at?: string
          id?: string
          instructions?: string | null
          is_active?: boolean
          lesson_id?: string | null
          pass_threshold?: number
          question_count?: number
          time_limit_minutes?: number | null
          title: string
        }
        Update: {
          assessment_type?: string
          course_id?: string
          created_at?: string
          id?: string
          instructions?: string | null
          is_active?: boolean
          lesson_id?: string | null
          pass_threshold?: number
          question_count?: number
          time_limit_minutes?: number | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "course_assessments_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "course_assessments_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "lessons"
            referencedColumns: ["id"]
          },
        ]
      }
      course_materials: {
        Row: {
          course_id: string
          created_at: string
          id: string
          paper: string | null
          title: string
          type: string
          url: string
          year: string | null
        }
        ComputedFields: never
        Insert: {
          course_id: string
          created_at?: string
          id?: string
          paper?: string | null
          title: string
          type?: string
          url: string
          year?: string | null
        }
        Update: {
          course_id?: string
          created_at?: string
          id?: string
          paper?: string | null
          title?: string
          type?: string
          url?: string
          year?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "course_materials_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      course_reviews: {
        Row: {
          course_id: string
          created_at: string
          id: string
          rating: number
          review_text: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          course_id: string
          created_at?: string
          id?: string
          rating: number
          review_text?: string | null
          user_id: string
        }
        Update: {
          course_id?: string
          created_at?: string
          id?: string
          rating?: number
          review_text?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "course_reviews_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      courses: {
        Row: {
          created_at: string
          created_by: string | null
          description: string | null
          grade_level: string | null
          id: string
          is_published: boolean
          subject: string | null
          thumbnail_url: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          grade_level?: string | null
          id?: string
          is_published?: boolean
          subject?: string | null
          thumbnail_url?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          grade_level?: string | null
          id?: string
          is_published?: boolean
          subject?: string | null
          thumbnail_url?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      ctf_submissions: {
        Row: {
          category: string | null
          challenge_name: string
          created_at: string
          flag: string
          id: string
          is_correct: boolean
          points: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          challenge_name: string
          created_at?: string
          flag: string
          id?: string
          is_correct?: boolean
          points?: number
          user_id: string
        }
        Update: {
          category?: string | null
          challenge_name?: string
          created_at?: string
          flag?: string
          id?: string
          is_correct?: boolean
          points?: number
          user_id?: string
        }
        Relationships: []
      }
      curriculum_assessment_specs: {
        Row: {
          created_at: string
          exam_code: string
          framework: string
          id: string
          level: string
          source_page: number | null
          source_title: string
          source_url: string
          specification: NonNullable<Json>
          subject_name: string
          verification_status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          exam_code: string
          framework?: string
          id?: string
          level?: string
          source_page?: number | null
          source_title: string
          source_url: string
          specification?: NonNullable<Json>
          subject_name: string
          verification_status?: string
        }
        Update: {
          created_at?: string
          exam_code?: string
          framework?: string
          id?: string
          level?: string
          source_page?: number | null
          source_title?: string
          source_url?: string
          specification?: NonNullable<Json>
          subject_name?: string
          verification_status?: string
        }
        Relationships: []
      }
      curriculum_competences: {
        Row: {
          code: string
          created_at: string
          id: string
          kind: string
          sort_order: number
          title: string
          topic_id: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          id?: string
          kind?: string
          sort_order?: number
          title: string
          topic_id: string
        }
        Update: {
          code?: string
          created_at?: string
          id?: string
          kind?: string
          sort_order?: number
          title?: string
          topic_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "curriculum_competences_topic_id_fkey"
            columns: ["topic_id"]
            isOneToOne: false
            referencedRelation: "curriculum_topics"
            referencedColumns: ["id"]
          },
        ]
      }
      curriculum_resources: {
        Row: {
          created_at: string
          description: string | null
          duration_minutes: number | null
          id: string
          is_featured: boolean | null
          kind: string
          sort_order: number | null
          source: string | null
          thumbnail_url: string | null
          title: string
          topic_id: string
          url: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          duration_minutes?: number | null
          id?: string
          is_featured?: boolean | null
          kind: string
          sort_order?: number | null
          source?: string | null
          thumbnail_url?: string | null
          title: string
          topic_id: string
          url?: string | null
        }
        Update: {
          created_at?: string
          description?: string | null
          duration_minutes?: number | null
          id?: string
          is_featured?: boolean | null
          kind?: string
          sort_order?: number | null
          source?: string | null
          thumbnail_url?: string | null
          title?: string
          topic_id?: string
          url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "curriculum_resources_topic_id_fkey"
            columns: ["topic_id"]
            isOneToOne: false
            referencedRelation: "curriculum_topics"
            referencedColumns: ["id"]
          },
        ]
      }
      curriculum_source_registry: {
        Row: {
          checked_at: string | null
          created_at: string
          framework: string
          id: string
          level: string
          status: string
          title: string
          url: string
        }
        ComputedFields: never
        Insert: {
          checked_at?: string | null
          created_at?: string
          framework: string
          id?: string
          level: string
          status?: string
          title: string
          url: string
        }
        Update: {
          checked_at?: string | null
          created_at?: string
          framework?: string
          id?: string
          level?: string
          status?: string
          title?: string
          url?: string
        }
        Relationships: []
      }
      curriculum_subjects: {
        Row: {
          code: string
          color: string | null
          created_at: string
          description: string | null
          framework: string
          grade: string
          icon: string | null
          id: string
          name: string
          sort_order: number | null
          source_title: string | null
          syllabus_url: string | null
          updated_at: string
          verification_status: string
        }
        ComputedFields: never
        Insert: {
          code: string
          color?: string | null
          created_at?: string
          description?: string | null
          framework?: string
          grade: string
          icon?: string | null
          id?: string
          name: string
          sort_order?: number | null
          source_title?: string | null
          syllabus_url?: string | null
          updated_at?: string
          verification_status?: string
        }
        Update: {
          code?: string
          color?: string | null
          created_at?: string
          description?: string | null
          framework?: string
          grade?: string
          icon?: string | null
          id?: string
          name?: string
          sort_order?: number | null
          source_title?: string | null
          syllabus_url?: string | null
          updated_at?: string
          verification_status?: string
        }
        Relationships: []
      }
      curriculum_topics: {
        Row: {
          code: string | null
          created_at: string
          description: string | null
          difficulty: string | null
          estimated_minutes: number | null
          id: string
          objectives: string[] | null
          parent_id: string | null
          sort_order: number | null
          source_page: number | null
          subject_id: string
          term: number | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          code?: string | null
          created_at?: string
          description?: string | null
          difficulty?: string | null
          estimated_minutes?: number | null
          id?: string
          objectives?: string[] | null
          parent_id?: string | null
          sort_order?: number | null
          source_page?: number | null
          subject_id: string
          term?: number | null
          title: string
          updated_at?: string
        }
        Update: {
          code?: string | null
          created_at?: string
          description?: string | null
          difficulty?: string | null
          estimated_minutes?: number | null
          id?: string
          objectives?: string[] | null
          parent_id?: string | null
          sort_order?: number | null
          source_page?: number | null
          subject_id?: string
          term?: number | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "curriculum_topics_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "curriculum_topics"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "curriculum_topics_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "curriculum_subjects"
            referencedColumns: ["id"]
          },
        ]
      }
      cyber_challenges: {
        Row: {
          challenge_name: string
          completed_at: string
          created_at: string
          id: string
          points: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          challenge_name: string
          completed_at?: string
          created_at?: string
          id?: string
          points?: number
          user_id: string
        }
        Update: {
          challenge_name?: string
          completed_at?: string
          created_at?: string
          id?: string
          points?: number
          user_id?: string
        }
        Relationships: []
      }
      daily_checkins: {
        Row: {
          checkin_date: string
          created_at: string
          id: string
          mood: string
          note: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          checkin_date?: string
          created_at?: string
          id?: string
          mood: string
          note?: string | null
          user_id: string
        }
        Update: {
          checkin_date?: string
          created_at?: string
          id?: string
          mood?: string
          note?: string | null
          user_id?: string
        }
        Relationships: []
      }
      developer_bounties: {
        Row: {
          created_at: string
          deadline: string | null
          description: string | null
          id: string
          poster_id: string
          reward_kwacha: number | null
          status: string
          tags: string[] | null
          title: string
          updated_at: string
          winner_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          deadline?: string | null
          description?: string | null
          id?: string
          poster_id: string
          reward_kwacha?: number | null
          status?: string
          tags?: string[] | null
          title: string
          updated_at?: string
          winner_id?: string | null
        }
        Update: {
          created_at?: string
          deadline?: string | null
          description?: string | null
          id?: string
          poster_id?: string
          reward_kwacha?: number | null
          status?: string
          tags?: string[] | null
          title?: string
          updated_at?: string
          winner_id?: string | null
        }
        Relationships: []
      }
      developer_bounty_submissions: {
        Row: {
          ai_review: string | null
          bounty_id: string
          created_at: string
          developer_id: string
          id: string
          notes: string | null
          repo_url: string | null
          score: number | null
          status: string | null
        }
        ComputedFields: never
        Insert: {
          ai_review?: string | null
          bounty_id: string
          created_at?: string
          developer_id: string
          id?: string
          notes?: string | null
          repo_url?: string | null
          score?: number | null
          status?: string | null
        }
        Update: {
          ai_review?: string | null
          bounty_id?: string
          created_at?: string
          developer_id?: string
          id?: string
          notes?: string | null
          repo_url?: string | null
          score?: number | null
          status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "developer_bounty_submissions_bounty_id_fkey"
            columns: ["bounty_id"]
            isOneToOne: false
            referencedRelation: "developer_bounties"
            referencedColumns: ["id"]
          },
        ]
      }
      developer_projects: {
        Row: {
          created_at: string
          description: string | null
          id: string
          language: string | null
          name: string
          progress: number | null
          repo_url: string | null
          status: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          language?: string | null
          name: string
          progress?: number | null
          repo_url?: string | null
          status?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          language?: string | null
          name?: string
          progress?: number | null
          repo_url?: string | null
          status?: string | null
          user_id?: string
        }
        Relationships: []
      }
      developer_reputation: {
        Row: {
          badges: NonNullable<Json>
          points: number
          tier: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          badges?: NonNullable<Json>
          points?: number
          tier?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          badges?: NonNullable<Json>
          points?: number
          tier?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      device_controls: {
        Row: {
          allowed_hours_end: string | null
          allowed_hours_start: string | null
          auto_lock_during_schedule: boolean
          content_filter_level: string
          created_at: string
          daily_screen_limit_minutes: number
          focus_required_before_free_time: boolean
          guardian_id: string
          id: string
          min_focus_minutes_per_day: number
          student_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          allowed_hours_end?: string | null
          allowed_hours_start?: string | null
          auto_lock_during_schedule?: boolean
          content_filter_level?: string
          created_at?: string
          daily_screen_limit_minutes?: number
          focus_required_before_free_time?: boolean
          guardian_id: string
          id?: string
          min_focus_minutes_per_day?: number
          student_id: string
          updated_at?: string
        }
        Update: {
          allowed_hours_end?: string | null
          allowed_hours_start?: string | null
          auto_lock_during_schedule?: boolean
          content_filter_level?: string
          created_at?: string
          daily_screen_limit_minutes?: number
          focus_required_before_free_time?: boolean
          guardian_id?: string
          id?: string
          min_focus_minutes_per_day?: number
          student_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      direct_messages: {
        Row: {
          content: string
          created_at: string
          id: string
          read_at: string | null
          recipient_id: string
          sender_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          id?: string
          read_at?: string | null
          recipient_id: string
          sender_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          read_at?: string | null
          recipient_id?: string
          sender_id?: string
        }
        Relationships: []
      }
      document_breakdowns: {
        Row: {
          content_hash: string
          created_at: string
          grade: string | null
          id: string
          is_shared: boolean
          owner_id: string
          paper_label: string | null
          source_kind: string
          subject: string | null
          summary: string | null
          title: string
          topics: NonNullable<Json>
          year: number | null
        }
        ComputedFields: never
        Insert: {
          content_hash: string
          created_at?: string
          grade?: string | null
          id?: string
          is_shared?: boolean
          owner_id: string
          paper_label?: string | null
          source_kind: string
          subject?: string | null
          summary?: string | null
          title?: string
          topics?: NonNullable<Json>
          year?: number | null
        }
        Update: {
          content_hash?: string
          created_at?: string
          grade?: string | null
          id?: string
          is_shared?: boolean
          owner_id?: string
          paper_label?: string | null
          source_kind?: string
          subject?: string | null
          summary?: string | null
          title?: string
          topics?: NonNullable<Json>
          year?: number | null
        }
        Relationships: []
      }
      donor_pledges: {
        Row: {
          amount_zmw: number
          created_at: string
          donor_name: string
          id: string
          is_public: boolean
          message: string | null
          pledger_id: string | null
          program_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount_zmw?: number
          created_at?: string
          donor_name: string
          id?: string
          is_public?: boolean
          message?: string | null
          pledger_id?: string | null
          program_id?: string | null
        }
        Update: {
          amount_zmw?: number
          created_at?: string
          donor_name?: string
          id?: string
          is_public?: boolean
          message?: string | null
          pledger_id?: string | null
          program_id?: string | null
        }
        Relationships: []
      }
      ecz_import_staging: {
        Row: {
          kind: string
          payload: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          kind: string
          payload: NonNullable<Json>
        }
        Update: {
          kind?: string
          payload?: NonNullable<Json>
        }
        Relationships: []
      }
      ecz_paper_questions: {
        Row: {
          answer: string | null
          created_at: string
          id: string
          marks: number | null
          page_end: number
          page_start: number
          paper_id: string
          question: string
          question_number: string
          review_status: string
          subtopic: string | null
          topic: string | null
          topic_basis: string
        }
        ComputedFields: never
        Insert: {
          answer?: string | null
          created_at?: string
          id?: string
          marks?: number | null
          page_end: number
          page_start: number
          paper_id: string
          question: string
          question_number: string
          review_status?: string
          subtopic?: string | null
          topic?: string | null
          topic_basis?: string
        }
        Update: {
          answer?: string | null
          created_at?: string
          id?: string
          marks?: number | null
          page_end?: number
          page_start?: number
          paper_id?: string
          question?: string
          question_number?: string
          review_status?: string
          subtopic?: string | null
          topic?: string | null
          topic_basis?: string
        }
        Relationships: [
          {
            foreignKeyName: "ecz_paper_questions_paper_id_fkey"
            columns: ["paper_id"]
            isOneToOne: false
            referencedRelation: "past_papers"
            referencedColumns: ["id"]
          },
        ]
      }
      education_policies: {
        Row: {
          actual_result: string | null
          budget: string | null
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          implemented_date: string | null
          province: string | null
          status: string
          target: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          actual_result?: string | null
          budget?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          implemented_date?: string | null
          province?: string | null
          status?: string
          target?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          actual_result?: string | null
          budget?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          implemented_date?: string | null
          province?: string | null
          status?: string
          target?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      email_send_log: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          message_id: string | null
          metadata: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email?: string
          status?: string
          template_name?: string
        }
        Relationships: []
      }
      email_send_state: {
        Row: {
          auth_email_ttl_minutes: number
          batch_size: number
          id: number
          retry_after_until: string | null
          send_delay_ms: number
          transactional_email_ttl_minutes: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Update: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Relationships: []
      }
      email_unsubscribe_tokens: {
        Row: {
          created_at: string
          email: string
          id: string
          token: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          token: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          token?: string
          used_at?: string | null
        }
        Relationships: []
      }
      enrollments: {
        Row: {
          completed_at: string | null
          course_id: string
          enrolled_at: string
          id: string
          progress: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          course_id: string
          enrolled_at?: string
          id?: string
          progress?: number
          user_id: string
        }
        Update: {
          completed_at?: string | null
          course_id?: string
          enrolled_at?: string
          id?: string
          progress?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "enrollments_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      event_attendees: {
        Row: {
          created_at: string
          event_id: string
          id: string
          rsvp_status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_id: string
          id?: string
          rsvp_status?: string
          user_id: string
        }
        Update: {
          created_at?: string
          event_id?: string
          id?: string
          rsvp_status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_attendees_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "community_events"
            referencedColumns: ["id"]
          },
        ]
      }
      feature_flags: {
        Row: {
          allowed_roles: string[]
          created_at: string
          description: string | null
          enabled: boolean
          id: string
          key: string
          rollout_percentage: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          allowed_roles?: string[]
          created_at?: string
          description?: string | null
          enabled?: boolean
          id?: string
          key: string
          rollout_percentage?: number
          updated_at?: string
        }
        Update: {
          allowed_roles?: string[]
          created_at?: string
          description?: string | null
          enabled?: boolean
          id?: string
          key?: string
          rollout_percentage?: number
          updated_at?: string
        }
        Relationships: []
      }
      flashcard_cards: {
        Row: {
          back: string
          created_at: string
          deck_id: string
          ease_factor: number
          front: string
          id: string
          interval_days: number
          next_review_date: string
          repetitions: number
        }
        ComputedFields: never
        Insert: {
          back: string
          created_at?: string
          deck_id: string
          ease_factor?: number
          front: string
          id?: string
          interval_days?: number
          next_review_date?: string
          repetitions?: number
        }
        Update: {
          back?: string
          created_at?: string
          deck_id?: string
          ease_factor?: number
          front?: string
          id?: string
          interval_days?: number
          next_review_date?: string
          repetitions?: number
        }
        Relationships: [
          {
            foreignKeyName: "flashcard_cards_deck_id_fkey"
            columns: ["deck_id"]
            isOneToOne: false
            referencedRelation: "flashcard_decks"
            referencedColumns: ["id"]
          },
        ]
      }
      flashcard_decks: {
        Row: {
          created_at: string
          description: string | null
          id: string
          subject: string | null
          tags: string[]
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          subject?: string | null
          tags?: string[]
          title: string
          user_id: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          subject?: string | null
          tags?: string[]
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      flashcard_reviews: {
        Row: {
          card_id: string
          created_at: string
          deck_id: string
          ease_after: number | null
          id: string
          interval_after: number | null
          quality: number
          seconds_spent: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          card_id: string
          created_at?: string
          deck_id: string
          ease_after?: number | null
          id?: string
          interval_after?: number | null
          quality: number
          seconds_spent?: number
          user_id: string
        }
        Update: {
          card_id?: string
          created_at?: string
          deck_id?: string
          ease_after?: number | null
          id?: string
          interval_after?: number | null
          quality?: number
          seconds_spent?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "flashcard_reviews_card_id_fkey"
            columns: ["card_id"]
            isOneToOne: false
            referencedRelation: "flashcard_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "flashcard_reviews_deck_id_fkey"
            columns: ["deck_id"]
            isOneToOne: false
            referencedRelation: "flashcard_decks"
            referencedColumns: ["id"]
          },
        ]
      }
      focus_sessions: {
        Row: {
          created_at: string
          distraction_count: number
          ended_at: string | null
          focus_minutes: number
          gave_up: boolean
          id: string
          sessions_completed: number
          started_at: string
          subject: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          distraction_count?: number
          ended_at?: string | null
          focus_minutes?: number
          gave_up?: boolean
          id?: string
          sessions_completed?: number
          started_at?: string
          subject: string
          user_id: string
        }
        Update: {
          created_at?: string
          distraction_count?: number
          ended_at?: string | null
          focus_minutes?: number
          gave_up?: boolean
          id?: string
          sessions_completed?: number
          started_at?: string
          subject?: string
          user_id?: string
        }
        Relationships: []
      }
      generated_quizzes: {
        Row: {
          ai_generated: boolean | null
          class_id: string | null
          created_at: string
          difficulty: string | null
          grade: string | null
          id: string
          questions: NonNullable<Json>
          subject: string | null
          teacher_id: string
          title: string
          topic: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ai_generated?: boolean | null
          class_id?: string | null
          created_at?: string
          difficulty?: string | null
          grade?: string | null
          id?: string
          questions?: NonNullable<Json>
          subject?: string | null
          teacher_id: string
          title: string
          topic?: string | null
          updated_at?: string
        }
        Update: {
          ai_generated?: boolean | null
          class_id?: string | null
          created_at?: string
          difficulty?: string | null
          grade?: string | null
          id?: string
          questions?: NonNullable<Json>
          subject?: string | null
          teacher_id?: string
          title?: string
          topic?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "generated_quizzes_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
        ]
      }
      grades: {
        Row: {
          course_id: string
          created_at: string
          grade_letter: string | null
          id: string
          recorded_by: string | null
          remarks: string | null
          score: number | null
          student_id: string
          term: string | null
        }
        ComputedFields: never
        Insert: {
          course_id: string
          created_at?: string
          grade_letter?: string | null
          id?: string
          recorded_by?: string | null
          remarks?: string | null
          score?: number | null
          student_id: string
          term?: string | null
        }
        Update: {
          course_id?: string
          created_at?: string
          grade_letter?: string | null
          id?: string
          recorded_by?: string | null
          remarks?: string | null
          score?: number | null
          student_id?: string
          term?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "grades_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      grants: {
        Row: {
          amount_zmw: number
          awarded_date: string | null
          created_at: string
          deadline: string | null
          donor_name: string
          id: string
          notes: string | null
          owner_id: string
          program_id: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          amount_zmw?: number
          awarded_date?: string | null
          created_at?: string
          deadline?: string | null
          donor_name: string
          id?: string
          notes?: string | null
          owner_id: string
          program_id?: string | null
          status?: string
        }
        Update: {
          amount_zmw?: number
          awarded_date?: string | null
          created_at?: string
          deadline?: string | null
          donor_name?: string
          id?: string
          notes?: string | null
          owner_id?: string
          program_id?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "grants_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "ngo_programs"
            referencedColumns: ["id"]
          },
        ]
      }
      group_files: {
        Row: {
          created_at: string
          file_name: string
          file_url: string
          group_id: string
          id: string
          mime: string | null
          size_bytes: number | null
          uploader_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          file_name: string
          file_url: string
          group_id: string
          id?: string
          mime?: string | null
          size_bytes?: number | null
          uploader_id: string
        }
        Update: {
          created_at?: string
          file_name?: string
          file_url?: string
          group_id?: string
          id?: string
          mime?: string | null
          size_bytes?: number | null
          uploader_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "group_files_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "study_groups"
            referencedColumns: ["id"]
          },
        ]
      }
      guardian_links: {
        Row: {
          created_at: string
          email: string | null
          guardian_id: string | null
          guardian_name: string
          id: string
          link_code: string | null
          mode: string
          phone: string
          relationship: string
          status: string
          student_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string | null
          guardian_id?: string | null
          guardian_name: string
          id?: string
          link_code?: string | null
          mode?: string
          phone?: string
          relationship: string
          status?: string
          student_id: string
        }
        Update: {
          created_at?: string
          email?: string | null
          guardian_id?: string | null
          guardian_name?: string
          id?: string
          link_code?: string | null
          mode?: string
          phone?: string
          relationship?: string
          status?: string
          student_id?: string
        }
        Relationships: []
      }
      guardian_reports: {
        Row: {
          created_at: string
          guardian_link_id: string | null
          id: string
          report_data: NonNullable<Json>
          student_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          guardian_link_id?: string | null
          id?: string
          report_data?: NonNullable<Json>
          student_id: string
        }
        Update: {
          created_at?: string
          guardian_link_id?: string | null
          id?: string
          report_data?: NonNullable<Json>
          student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "guardian_reports_guardian_link_id_fkey"
            columns: ["guardian_link_id"]
            isOneToOne: false
            referencedRelation: "guardian_links"
            referencedColumns: ["id"]
          },
        ]
      }
      guardian_rewards: {
        Row: {
          claimed: boolean | null
          created_at: string
          current_progress: number | null
          guardian_id: string
          id: string
          student_id: string
          target_lessons: number | null
          title: string
        }
        ComputedFields: never
        Insert: {
          claimed?: boolean | null
          created_at?: string
          current_progress?: number | null
          guardian_id: string
          id?: string
          student_id: string
          target_lessons?: number | null
          title: string
        }
        Update: {
          claimed?: boolean | null
          created_at?: string
          current_progress?: number | null
          guardian_id?: string
          id?: string
          student_id?: string
          target_lessons?: number | null
          title?: string
        }
        Relationships: []
      }
      job_applications: {
        Row: {
          applied_at: string
          company: string
          created_at: string
          id: string
          notes: string | null
          position: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          applied_at?: string
          company: string
          created_at?: string
          id?: string
          notes?: string | null
          position: string
          status?: string
          user_id: string
        }
        Update: {
          applied_at?: string
          company?: string
          created_at?: string
          id?: string
          notes?: string | null
          position?: string
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      learning_paths: {
        Row: {
          created_at: string
          generated_by_ai: boolean | null
          id: string
          progress: number
          steps: NonNullable<Json>
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          generated_by_ai?: boolean | null
          id?: string
          progress?: number
          steps?: NonNullable<Json>
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          generated_by_ai?: boolean | null
          id?: string
          progress?: number
          steps?: NonNullable<Json>
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      lesson_completions: {
        Row: {
          completed_at: string
          course_id: string
          id: string
          lesson_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string
          course_id: string
          id?: string
          lesson_id: string
          user_id: string
        }
        Update: {
          completed_at?: string
          course_id?: string
          id?: string
          lesson_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lesson_completions_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lesson_completions_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "lessons"
            referencedColumns: ["id"]
          },
        ]
      }
      lesson_plan_versions: {
        Row: {
          content: NonNullable<Json>
          created_at: string
          id: string
          note: string | null
          plan_id: string
          teacher_id: string
        }
        ComputedFields: never
        Insert: {
          content: NonNullable<Json>
          created_at?: string
          id?: string
          note?: string | null
          plan_id: string
          teacher_id: string
        }
        Update: {
          content?: NonNullable<Json>
          created_at?: string
          id?: string
          note?: string | null
          plan_id?: string
          teacher_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lesson_plan_versions_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "lesson_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      lesson_plans: {
        Row: {
          ai_generated: boolean | null
          class_id: string | null
          content: NonNullable<Json>
          created_at: string
          grade: string | null
          id: string
          subject: string | null
          teacher_id: string
          title: string
          topic: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ai_generated?: boolean | null
          class_id?: string | null
          content?: NonNullable<Json>
          created_at?: string
          grade?: string | null
          id?: string
          subject?: string | null
          teacher_id: string
          title: string
          topic?: string | null
          updated_at?: string
        }
        Update: {
          ai_generated?: boolean | null
          class_id?: string | null
          content?: NonNullable<Json>
          created_at?: string
          grade?: string | null
          id?: string
          subject?: string | null
          teacher_id?: string
          title?: string
          topic?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "lesson_plans_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
        ]
      }
      lessons: {
        Row: {
          content: string | null
          course_id: string
          created_at: string
          duration_minutes: number | null
          id: string
          order_index: number
          title: string
          updated_at: string
          video_url: string | null
        }
        ComputedFields: never
        Insert: {
          content?: string | null
          course_id: string
          created_at?: string
          duration_minutes?: number | null
          id?: string
          order_index?: number
          title: string
          updated_at?: string
          video_url?: string | null
        }
        Update: {
          content?: string | null
          course_id?: string
          created_at?: string
          duration_minutes?: number | null
          id?: string
          order_index?: number
          title?: string
          updated_at?: string
          video_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lessons_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      login_events: {
        Row: {
          browser: string | null
          created_at: string
          device_fingerprint: string
          device_name: string | null
          device_type: string | null
          id: string
          ip_address: string | null
          is_new_device: boolean
          location: string | null
          os: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          browser?: string | null
          created_at?: string
          device_fingerprint: string
          device_name?: string | null
          device_type?: string | null
          id?: string
          ip_address?: string | null
          is_new_device?: boolean
          location?: string | null
          os?: string | null
          user_id: string
        }
        Update: {
          browser?: string | null
          created_at?: string
          device_fingerprint?: string
          device_name?: string | null
          device_type?: string | null
          id?: string
          ip_address?: string | null
          is_new_device?: boolean
          location?: string | null
          os?: string | null
          user_id?: string
        }
        Relationships: []
      }
      marketplace_services: {
        Row: {
          category: string | null
          created_at: string
          delivery_days: number | null
          description: string | null
          id: string
          price_zmw: number
          status: string
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          created_at?: string
          delivery_days?: number | null
          description?: string | null
          id?: string
          price_zmw?: number
          status?: string
          title: string
          user_id: string
        }
        Update: {
          category?: string | null
          created_at?: string
          delivery_days?: number | null
          description?: string | null
          id?: string
          price_zmw?: number
          status?: string
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      mastery_entries: {
        Row: {
          class_id: string
          competence_code: string
          competence_title: string | null
          created_at: string
          id: string
          lesson_date: string
          mastered: boolean
          student_id: string
          teacher_id: string
        }
        ComputedFields: never
        Insert: {
          class_id: string
          competence_code: string
          competence_title?: string | null
          created_at?: string
          id?: string
          lesson_date?: string
          mastered: boolean
          student_id: string
          teacher_id: string
        }
        Update: {
          class_id?: string
          competence_code?: string
          competence_title?: string | null
          created_at?: string
          id?: string
          lesson_date?: string
          mastered?: boolean
          student_id?: string
          teacher_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "mastery_entries_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
        ]
      }
      medical_case_notes: {
        Row: {
          ai_generated: boolean | null
          assessment: string | null
          created_at: string
          id: string
          objective: string | null
          patient_id: string | null
          plan: string | null
          subjective: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          ai_generated?: boolean | null
          assessment?: string | null
          created_at?: string
          id?: string
          objective?: string | null
          patient_id?: string | null
          plan?: string | null
          subjective?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          ai_generated?: boolean | null
          assessment?: string | null
          created_at?: string
          id?: string
          objective?: string | null
          patient_id?: string | null
          plan?: string | null
          subjective?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "medical_case_notes_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "medical_patients"
            referencedColumns: ["id"]
          },
        ]
      }
      medical_cpd_activities: {
        Row: {
          category: string
          completed_at: string
          created_at: string
          evidence_url: string | null
          hours: number
          id: string
          provider: string | null
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          completed_at?: string
          created_at?: string
          evidence_url?: string | null
          hours?: number
          id?: string
          provider?: string | null
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          category?: string
          completed_at?: string
          created_at?: string
          evidence_url?: string | null
          hours?: number
          id?: string
          provider?: string | null
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      medical_drug_lookups: {
        Row: {
          checked_at: string
          drug_name: string
          id: string
          result: Json | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          checked_at?: string
          drug_name: string
          id?: string
          result?: Json | null
          user_id: string
        }
        Update: {
          checked_at?: string
          drug_name?: string
          id?: string
          result?: Json | null
          user_id?: string
        }
        Relationships: []
      }
      medical_patients: {
        Row: {
          age: number | null
          complaint: string | null
          created_at: string
          id: string
          initials: string
          next_review: string | null
          notes: string | null
          owner_id: string
          sex: string | null
          status: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          age?: number | null
          complaint?: string | null
          created_at?: string
          id?: string
          initials: string
          next_review?: string | null
          notes?: string | null
          owner_id: string
          sex?: string | null
          status?: string | null
          updated_at?: string
        }
        Update: {
          age?: number | null
          complaint?: string | null
          created_at?: string
          id?: string
          initials?: string
          next_review?: string | null
          notes?: string | null
          owner_id?: string
          sex?: string | null
          status?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      mentor_requests: {
        Row: {
          created_at: string
          id: string
          mentor_id: string
          message: string
          requester_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          mentor_id: string
          message: string
          requester_id: string
          status?: string
        }
        Update: {
          created_at?: string
          id?: string
          mentor_id?: string
          message?: string
          requester_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "mentor_requests_mentor_id_fkey"
            columns: ["mentor_id"]
            isOneToOne: false
            referencedRelation: "mentors_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      mentors_directory: {
        Row: {
          bio: string | null
          contact_email: string | null
          created_at: string
          created_by: string
          directory_type: string
          expertise: string | null
          id: string
          is_verified: boolean
          linkedin_url: string | null
          name: string
          province: string | null
          sectors: string[] | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          bio?: string | null
          contact_email?: string | null
          created_at?: string
          created_by: string
          directory_type?: string
          expertise?: string | null
          id?: string
          is_verified?: boolean
          linkedin_url?: string | null
          name: string
          province?: string | null
          sectors?: string[] | null
          user_id?: string | null
        }
        Update: {
          bio?: string | null
          contact_email?: string | null
          created_at?: string
          created_by?: string
          directory_type?: string
          expertise?: string | null
          id?: string
          is_verified?: boolean
          linkedin_url?: string | null
          name?: string
          province?: string | null
          sectors?: string[] | null
          user_id?: string | null
        }
        Relationships: []
      }
      mentorships: {
        Row: {
          created_at: string
          goals: string | null
          id: string
          mentee_id: string
          mentor_id: string
          notes: string | null
          status: string
          subject_area: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          goals?: string | null
          id?: string
          mentee_id: string
          mentor_id: string
          notes?: string | null
          status?: string
          subject_area: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          goals?: string | null
          id?: string
          mentee_id?: string
          mentor_id?: string
          notes?: string | null
          status?: string
          subject_area?: string
          updated_at?: string
        }
        Relationships: []
      }
      messages: {
        Row: {
          content: string
          created_at: string
          file_url: string | null
          id: string
          room_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          file_url?: string | null
          id?: string
          room_id: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          file_url?: string | null
          id?: string
          room_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "chat_rooms"
            referencedColumns: ["id"]
          },
        ]
      }
      monitoring_alerts: {
        Row: {
          created_at: string
          details: string | null
          event_type: string
          id: string
          occurrences: number
          severity: string
          status: string
          title: string
          updated_at: string
          window_start: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          details?: string | null
          event_type: string
          id?: string
          occurrences?: number
          severity?: string
          status?: string
          title: string
          updated_at?: string
          window_start?: string
        }
        Update: {
          created_at?: string
          details?: string | null
          event_type?: string
          id?: string
          occurrences?: number
          severity?: string
          status?: string
          title?: string
          updated_at?: string
          window_start?: string
        }
        Relationships: []
      }
      ngo_beneficiaries: {
        Row: {
          age: number | null
          created_at: string
          gender: string | null
          id: string
          name: string
          notes: string | null
          owner_id: string
          program_id: string
          school: string | null
        }
        ComputedFields: never
        Insert: {
          age?: number | null
          created_at?: string
          gender?: string | null
          id?: string
          name: string
          notes?: string | null
          owner_id: string
          program_id: string
          school?: string | null
        }
        Update: {
          age?: number | null
          created_at?: string
          gender?: string | null
          id?: string
          name?: string
          notes?: string | null
          owner_id?: string
          program_id?: string
          school?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ngo_beneficiaries_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "ngo_programs"
            referencedColumns: ["id"]
          },
        ]
      }
      ngo_impact_reports: {
        Row: {
          created_at: string
          generated_by_ai: boolean | null
          id: string
          metrics: NonNullable<Json>
          narrative: string | null
          period: string
          program_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          generated_by_ai?: boolean | null
          id?: string
          metrics?: NonNullable<Json>
          narrative?: string | null
          period: string
          program_id?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          generated_by_ai?: boolean | null
          id?: string
          metrics?: NonNullable<Json>
          narrative?: string | null
          period?: string
          program_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ngo_impact_reports_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "ngo_programs"
            referencedColumns: ["id"]
          },
        ]
      }
      ngo_partnerships: {
        Row: {
          contact_email: string | null
          created_at: string
          created_by: string | null
          end_date: string | null
          focus_area: string | null
          funding_amount: number | null
          id: string
          ngo_name: string
          notes: string | null
          program_name: string
          province: string | null
          start_date: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          contact_email?: string | null
          created_at?: string
          created_by?: string | null
          end_date?: string | null
          focus_area?: string | null
          funding_amount?: number | null
          id?: string
          ngo_name: string
          notes?: string | null
          program_name: string
          province?: string | null
          start_date?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          contact_email?: string | null
          created_at?: string
          created_by?: string | null
          end_date?: string | null
          focus_area?: string | null
          funding_amount?: number | null
          id?: string
          ngo_name?: string
          notes?: string | null
          program_name?: string
          province?: string | null
          start_date?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      ngo_programs: {
        Row: {
          beneficiaries_count: number | null
          beneficiaries_target: number | null
          budget_zmw: number | null
          created_at: string
          description: string | null
          end_date: string | null
          focus_area: string | null
          id: string
          name: string
          owner_id: string
          province: string | null
          start_date: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          beneficiaries_count?: number | null
          beneficiaries_target?: number | null
          budget_zmw?: number | null
          created_at?: string
          description?: string | null
          end_date?: string | null
          focus_area?: string | null
          id?: string
          name: string
          owner_id: string
          province?: string | null
          start_date?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          beneficiaries_count?: number | null
          beneficiaries_target?: number | null
          budget_zmw?: number | null
          created_at?: string
          description?: string | null
          end_date?: string | null
          focus_area?: string | null
          id?: string
          name?: string
          owner_id?: string
          province?: string | null
          start_date?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      note_folders: {
        Row: {
          color: string
          created_at: string
          icon: string
          id: string
          name: string
          position: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          color?: string
          created_at?: string
          icon?: string
          id?: string
          name: string
          position?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          color?: string
          created_at?: string
          icon?: string
          id?: string
          name?: string
          position?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          created_at: string
          id: string
          is_read: boolean
          link: string | null
          message: string | null
          title: string
          type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_read?: boolean
          link?: string | null
          message?: string | null
          title: string
          type: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_read?: boolean
          link?: string | null
          message?: string | null
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      open_learning_materials: {
        Row: {
          attribution: string | null
          content: string | null
          curriculum_status: string
          download_url: string | null
          id: string
          import_status: string
          imported_at: string
          language: string
          level: number | null
          license_name: string | null
          license_url: string | null
          material_type: string
          provider: string
          source_url: string
          title: string
        }
        ComputedFields: never
        Insert: {
          attribution?: string | null
          content?: string | null
          curriculum_status?: string
          download_url?: string | null
          id?: string
          import_status?: string
          imported_at?: string
          language?: string
          level?: number | null
          license_name?: string | null
          license_url?: string | null
          material_type?: string
          provider: string
          source_url: string
          title: string
        }
        Update: {
          attribution?: string | null
          content?: string | null
          curriculum_status?: string
          download_url?: string | null
          id?: string
          import_status?: string
          imported_at?: string
          language?: string
          level?: number | null
          license_name?: string | null
          license_url?: string | null
          material_type?: string
          provider?: string
          source_url?: string
          title?: string
        }
        Relationships: []
      }
      page_followers: {
        Row: {
          created_at: string
          id: string
          page_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          page_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          page_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "page_followers_page_id_fkey"
            columns: ["page_id"]
            isOneToOne: false
            referencedRelation: "community_pages"
            referencedColumns: ["id"]
          },
        ]
      }
      page_posts: {
        Row: {
          author_id: string
          content: string
          created_at: string
          id: string
          link_url: string | null
          media_url: string | null
          page_id: string
          post_type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author_id: string
          content: string
          created_at?: string
          id?: string
          link_url?: string | null
          media_url?: string | null
          page_id: string
          post_type?: string
          updated_at?: string
        }
        Update: {
          author_id?: string
          content?: string
          created_at?: string
          id?: string
          link_url?: string | null
          media_url?: string | null
          page_id?: string
          post_type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "page_posts_page_id_fkey"
            columns: ["page_id"]
            isOneToOne: false
            referencedRelation: "community_pages"
            referencedColumns: ["id"]
          },
        ]
      }
      parent_updates: {
        Row: {
          ai_generated: boolean | null
          body: string
          created_at: string
          id: string
          parent_id: string | null
          read_at: string | null
          sent_at: string | null
          student_id: string
          subject: string
          teacher_id: string
        }
        ComputedFields: never
        Insert: {
          ai_generated?: boolean | null
          body: string
          created_at?: string
          id?: string
          parent_id?: string | null
          read_at?: string | null
          sent_at?: string | null
          student_id: string
          subject: string
          teacher_id: string
        }
        Update: {
          ai_generated?: boolean | null
          body?: string
          created_at?: string
          id?: string
          parent_id?: string | null
          read_at?: string | null
          sent_at?: string | null
          student_id?: string
          subject?: string
          teacher_id?: string
        }
        Relationships: []
      }
      partner_schools: {
        Row: {
          contact_person: string | null
          contact_phone: string | null
          created_at: string
          district: string | null
          id: string
          name: string
          owner_id: string
          province: string | null
          school_type: string | null
          students_enrolled: number | null
        }
        ComputedFields: never
        Insert: {
          contact_person?: string | null
          contact_phone?: string | null
          created_at?: string
          district?: string | null
          id?: string
          name: string
          owner_id: string
          province?: string | null
          school_type?: string | null
          students_enrolled?: number | null
        }
        Update: {
          contact_person?: string | null
          contact_phone?: string | null
          created_at?: string
          district?: string | null
          id?: string
          name?: string
          owner_id?: string
          province?: string | null
          school_type?: string | null
          students_enrolled?: number | null
        }
        Relationships: []
      }
      past_papers: {
        Row: {
          catalogue_url: string | null
          created_at: string
          external_url: string | null
          file_url: string | null
          gap_note: string
          grade: string
          has_marking_scheme: boolean
          id: string
          index_status: string
          page_count: number | null
          paper: string
          permission_basis: string | null
          source: string | null
          source_key: string | null
          subject: string
          title: string
          uploaded_by: string | null
          year: string
        }
        ComputedFields: never
        Insert: {
          catalogue_url?: string | null
          created_at?: string
          external_url?: string | null
          file_url?: string | null
          gap_note?: string
          grade: string
          has_marking_scheme?: boolean
          id?: string
          index_status?: string
          page_count?: number | null
          paper?: string
          permission_basis?: string | null
          source?: string | null
          source_key?: string | null
          subject: string
          title: string
          uploaded_by?: string | null
          year: string
        }
        Update: {
          catalogue_url?: string | null
          created_at?: string
          external_url?: string | null
          file_url?: string | null
          gap_note?: string
          grade?: string
          has_marking_scheme?: boolean
          id?: string
          index_status?: string
          page_count?: number | null
          paper?: string
          permission_basis?: string | null
          source?: string | null
          source_key?: string | null
          subject?: string
          title?: string
          uploaded_by?: string | null
          year?: string
        }
        Relationships: []
      }
      peer_matches: {
        Row: {
          created_at: string
          id: string
          match_score: number | null
          matched_user_id: string
          message: string | null
          requester_id: string
          status: string
          subjects: string[] | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          match_score?: number | null
          matched_user_id: string
          message?: string | null
          requester_id: string
          status?: string
          subjects?: string[] | null
        }
        Update: {
          created_at?: string
          id?: string
          match_score?: number | null
          matched_user_id?: string
          message?: string | null
          requester_id?: string
          status?: string
          subjects?: string[] | null
        }
        Relationships: []
      }
      pitch_decks: {
        Row: {
          content_json: NonNullable<Json>
          created_at: string
          id: string
          title: string
          updated_at: string
          user_id: string
          venture_id: string | null
        }
        ComputedFields: never
        Insert: {
          content_json?: NonNullable<Json>
          created_at?: string
          id?: string
          title: string
          updated_at?: string
          user_id: string
          venture_id?: string | null
        }
        Update: {
          content_json?: NonNullable<Json>
          created_at?: string
          id?: string
          title?: string
          updated_at?: string
          user_id?: string
          venture_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "pitch_decks_venture_id_fkey"
            columns: ["venture_id"]
            isOneToOne: false
            referencedRelation: "ventures"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          app_block_consent: boolean | null
          avatar_url: string | null
          bio: string | null
          career_interest: string | null
          created_at: string
          date_of_birth: string | null
          device_setup_complete: boolean
          education_level: string | null
          exam_target: string | null
          exam_year: number | null
          favorite_subjects: string[] | null
          full_name: string | null
          grade: string | null
          grades_taught: string[] | null
          guardian_contact: string | null
          guardian_details: Json | null
          id: string
          institution_name: string | null
          institution_type: string | null
          learning_goals_detailed: Json | null
          learning_style: string | null
          num_children: number | null
          onboarding_extras_complete: boolean | null
          phone: string | null
          preferred_language: string | null
          program_of_study: string | null
          province: string | null
          relationship_to_child: string | null
          role: Database["public"]["Enums"]["app_role"]
          school: string | null
          school_emis_number: string | null
          study_goals: string | null
          subjects: string[] | null
          subjects_taught: string[] | null
          teacher_qualification: string | null
          teacher_setup_complete: boolean
          theme_preference: string | null
          ts_number: string | null
          updated_at: string
          year_of_study: string | null
          years_experience: number | null
        }
        ComputedFields: never
        Insert: {
          app_block_consent?: boolean | null
          avatar_url?: string | null
          bio?: string | null
          career_interest?: string | null
          created_at?: string
          date_of_birth?: string | null
          device_setup_complete?: boolean
          education_level?: string | null
          exam_target?: string | null
          exam_year?: number | null
          favorite_subjects?: string[] | null
          full_name?: string | null
          grade?: string | null
          grades_taught?: string[] | null
          guardian_contact?: string | null
          guardian_details?: Json | null
          id: string
          institution_name?: string | null
          institution_type?: string | null
          learning_goals_detailed?: Json | null
          learning_style?: string | null
          num_children?: number | null
          onboarding_extras_complete?: boolean | null
          phone?: string | null
          preferred_language?: string | null
          program_of_study?: string | null
          province?: string | null
          relationship_to_child?: string | null
          role?: Database["public"]["Enums"]["app_role"]
          school?: string | null
          school_emis_number?: string | null
          study_goals?: string | null
          subjects?: string[] | null
          subjects_taught?: string[] | null
          teacher_qualification?: string | null
          teacher_setup_complete?: boolean
          theme_preference?: string | null
          ts_number?: string | null
          updated_at?: string
          year_of_study?: string | null
          years_experience?: number | null
        }
        Update: {
          app_block_consent?: boolean | null
          avatar_url?: string | null
          bio?: string | null
          career_interest?: string | null
          created_at?: string
          date_of_birth?: string | null
          device_setup_complete?: boolean
          education_level?: string | null
          exam_target?: string | null
          exam_year?: number | null
          favorite_subjects?: string[] | null
          full_name?: string | null
          grade?: string | null
          grades_taught?: string[] | null
          guardian_contact?: string | null
          guardian_details?: Json | null
          id?: string
          institution_name?: string | null
          institution_type?: string | null
          learning_goals_detailed?: Json | null
          learning_style?: string | null
          num_children?: number | null
          onboarding_extras_complete?: boolean | null
          phone?: string | null
          preferred_language?: string | null
          program_of_study?: string | null
          province?: string | null
          relationship_to_child?: string | null
          role?: Database["public"]["Enums"]["app_role"]
          school?: string | null
          school_emis_number?: string | null
          study_goals?: string | null
          subjects?: string[] | null
          subjects_taught?: string[] | null
          teacher_qualification?: string | null
          teacher_setup_complete?: boolean
          theme_preference?: string | null
          ts_number?: string | null
          updated_at?: string
          year_of_study?: string | null
          years_experience?: number | null
        }
        Relationships: []
      }
      push_subscriptions: {
        Row: {
          created_at: string
          id: string
          subscription: NonNullable<Json>
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          subscription: NonNullable<Json>
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          subscription?: NonNullable<Json>
          user_id?: string
        }
        Relationships: []
      }
      question_bank: {
        Row: {
          answer: string | null
          breakdown_id: string
          created_at: string
          diagram_path: string | null
          grade: string | null
          id: string
          is_shared: boolean
          marks: number | null
          owner_id: string
          paper_label: string | null
          question: string
          question_number: string | null
          source_kind: string
          subject: string | null
          topic: string | null
          year: number | null
        }
        ComputedFields: never
        Insert: {
          answer?: string | null
          breakdown_id: string
          created_at?: string
          diagram_path?: string | null
          grade?: string | null
          id?: string
          is_shared?: boolean
          marks?: number | null
          owner_id: string
          paper_label?: string | null
          question: string
          question_number?: string | null
          source_kind: string
          subject?: string | null
          topic?: string | null
          year?: number | null
        }
        Update: {
          answer?: string | null
          breakdown_id?: string
          created_at?: string
          diagram_path?: string | null
          grade?: string | null
          id?: string
          is_shared?: boolean
          marks?: number | null
          owner_id?: string
          paper_label?: string | null
          question?: string
          question_number?: string | null
          source_kind?: string
          subject?: string | null
          topic?: string | null
          year?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "question_bank_breakdown_id_fkey"
            columns: ["breakdown_id"]
            isOneToOne: false
            referencedRelation: "document_breakdowns"
            referencedColumns: ["id"]
          },
        ]
      }
      quiz_attempts: {
        Row: {
          correct_answers: number
          created_at: string
          grade_level: string
          id: string
          subject: string
          time_taken_seconds: number | null
          total_questions: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          correct_answers: number
          created_at?: string
          grade_level: string
          id?: string
          subject: string
          time_taken_seconds?: number | null
          total_questions: number
          user_id: string
        }
        Update: {
          correct_answers?: number
          created_at?: string
          grade_level?: string
          id?: string
          subject?: string
          time_taken_seconds?: number | null
          total_questions?: number
          user_id?: string
        }
        Relationships: []
      }
      reading_list: {
        Row: {
          completed: boolean | null
          created_at: string
          id: string
          item_type: string | null
          title: string
          url: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed?: boolean | null
          created_at?: string
          id?: string
          item_type?: string | null
          title: string
          url?: string | null
          user_id: string
        }
        Update: {
          completed?: boolean | null
          created_at?: string
          id?: string
          item_type?: string | null
          title?: string
          url?: string | null
          user_id?: string
        }
        Relationships: []
      }
      resource_repository: {
        Row: {
          bucket: string
          category: string
          created_at: string
          description: string | null
          downloads: number
          folder_path: string
          grade_level: string | null
          id: string
          is_public: boolean
          kind: string
          metadata: NonNullable<Json>
          mime_type: string | null
          size_bytes: number | null
          source: string | null
          storage_path: string
          subject: string | null
          tags: string[]
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          bucket?: string
          category?: string
          created_at?: string
          description?: string | null
          downloads?: number
          folder_path?: string
          grade_level?: string | null
          id?: string
          is_public?: boolean
          kind?: string
          metadata?: NonNullable<Json>
          mime_type?: string | null
          size_bytes?: number | null
          source?: string | null
          storage_path: string
          subject?: string | null
          tags?: string[]
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          bucket?: string
          category?: string
          created_at?: string
          description?: string | null
          downloads?: number
          folder_path?: string
          grade_level?: string | null
          id?: string
          is_public?: boolean
          kind?: string
          metadata?: NonNullable<Json>
          mime_type?: string | null
          size_bytes?: number | null
          source?: string | null
          storage_path?: string
          subject?: string | null
          tags?: string[]
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      result_audit: {
        Row: {
          action: string
          actor_id: string
          batch_id: string
          created_at: string
          detail: NonNullable<Json>
          id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id: string
          batch_id: string
          created_at?: string
          detail?: NonNullable<Json>
          id?: string
        }
        Update: {
          action?: string
          actor_id?: string
          batch_id?: string
          created_at?: string
          detail?: NonNullable<Json>
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "result_audit_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "result_batches"
            referencedColumns: ["id"]
          },
        ]
      }
      result_batches: {
        Row: {
          academic_year: number
          approved_at: string | null
          approved_by: string | null
          assessment_date: string
          certificate_percent: number | null
          class_id: string
          class_name: string
          created_at: string
          id: string
          maximum: number
          pass_percent: number
          period_kind: string
          published_at: string | null
          review_note: string | null
          school_id: string
          school_name: string
          state: string
          subject: string
          teacher_id: string
          term: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          academic_year: number
          approved_at?: string | null
          approved_by?: string | null
          assessment_date?: string
          certificate_percent?: number | null
          class_id: string
          class_name: string
          created_at?: string
          id?: string
          maximum: number
          pass_percent: number
          period_kind?: string
          published_at?: string | null
          review_note?: string | null
          school_id: string
          school_name: string
          state?: string
          subject: string
          teacher_id: string
          term: string
          title: string
          updated_at?: string
        }
        Update: {
          academic_year?: number
          approved_at?: string | null
          approved_by?: string | null
          assessment_date?: string
          certificate_percent?: number | null
          class_id?: string
          class_name?: string
          created_at?: string
          id?: string
          maximum?: number
          pass_percent?: number
          period_kind?: string
          published_at?: string | null
          review_note?: string | null
          school_id?: string
          school_name?: string
          state?: string
          subject?: string
          teacher_id?: string
          term?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "result_batches_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "result_batches_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      result_entries: {
        Row: {
          batch_id: string
          comment: string
          id: string
          learner_name: string
          mark: number | null
          status: string
          student_id: string
        }
        ComputedFields: never
        Insert: {
          batch_id: string
          comment?: string
          id?: string
          learner_name: string
          mark?: number | null
          status?: string
          student_id: string
        }
        Update: {
          batch_id?: string
          comment?: string
          id?: string
          learner_name?: string
          mark?: number | null
          status?: string
          student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "result_entries_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "result_batches"
            referencedColumns: ["id"]
          },
        ]
      }
      school_announcements: {
        Row: {
          audience: string
          author_id: string
          body: string | null
          created_at: string
          id: string
          priority: string
          school: string
          title: string
        }
        ComputedFields: never
        Insert: {
          audience?: string
          author_id: string
          body?: string | null
          created_at?: string
          id?: string
          priority?: string
          school: string
          title: string
        }
        Update: {
          audience?: string
          author_id?: string
          body?: string | null
          created_at?: string
          id?: string
          priority?: string
          school?: string
          title?: string
        }
        Relationships: []
      }
      school_events: {
        Row: {
          created_at: string
          created_by: string
          description: string | null
          end_date: string | null
          event_date: string
          event_type: string
          id: string
          school_id: string | null
          school_name: string
          title: string
          venue: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          description?: string | null
          end_date?: string | null
          event_date: string
          event_type?: string
          id?: string
          school_id?: string | null
          school_name: string
          title: string
          venue?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string
          description?: string | null
          end_date?: string | null
          event_date?: string
          event_type?: string
          id?: string
          school_id?: string | null
          school_name?: string
          title?: string
          venue?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "school_events_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      school_interventions: {
        Row: {
          created_at: string
          description: string | null
          id: string
          intervention_date: string
          intervention_type: string
          notes: string | null
          owner_id: string
          program_id: string | null
          school_id: string
          students_reached: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          intervention_date?: string
          intervention_type: string
          notes?: string | null
          owner_id: string
          program_id?: string | null
          school_id: string
          students_reached?: number | null
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          intervention_date?: string
          intervention_type?: string
          notes?: string | null
          owner_id?: string
          program_id?: string | null
          school_id?: string
          students_reached?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "school_interventions_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "ngo_programs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "school_interventions_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "partner_schools"
            referencedColumns: ["id"]
          },
        ]
      }
      school_members: {
        Row: {
          created_at: string
          id: string
          member_role: string
          position: string
          school_id: string
          staff_number: string
          subjects: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          member_role?: string
          position?: string
          school_id: string
          staff_number?: string
          subjects?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          member_role?: string
          position?: string
          school_id?: string
          staff_number?: string
          subjects?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "school_members_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      school_periods: {
        Row: {
          created_at: string
          end_time: string
          id: string
          is_break: boolean
          label: string
          school_id: string
          start_time: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          end_time: string
          id?: string
          is_break?: boolean
          label: string
          school_id: string
          start_time: string
        }
        Update: {
          created_at?: string
          end_time?: string
          id?: string
          is_break?: boolean
          label?: string
          school_id?: string
          start_time?: string
        }
        Relationships: [
          {
            foreignKeyName: "school_periods_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      school_substitutions: {
        Row: {
          cancelled: boolean
          created_at: string
          created_by: string
          id: string
          lesson_date: string
          note: string
          room: string
          school_id: string
          slot_id: string
          substitute_teacher_id: string | null
        }
        ComputedFields: never
        Insert: {
          cancelled?: boolean
          created_at?: string
          created_by: string
          id?: string
          lesson_date: string
          note?: string
          room?: string
          school_id: string
          slot_id: string
          substitute_teacher_id?: string | null
        }
        Update: {
          cancelled?: boolean
          created_at?: string
          created_by?: string
          id?: string
          lesson_date?: string
          note?: string
          room?: string
          school_id?: string
          slot_id?: string
          substitute_teacher_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "school_substitutions_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "school_substitutions_slot_id_fkey"
            columns: ["slot_id"]
            isOneToOne: false
            referencedRelation: "school_timetable_slots"
            referencedColumns: ["id"]
          },
        ]
      }
      school_timetable_slots: {
        Row: {
          class_id: string
          created_at: string
          day_of_week: number
          id: string
          period_id: string
          room: string
          school_id: string
          subject: string
          teacher_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          class_id: string
          created_at?: string
          day_of_week: number
          id?: string
          period_id: string
          room?: string
          school_id: string
          subject: string
          teacher_id: string
          updated_at?: string
        }
        Update: {
          class_id?: string
          created_at?: string
          day_of_week?: number
          id?: string
          period_id?: string
          room?: string
          school_id?: string
          subject?: string
          teacher_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "school_timetable_slots_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "school_timetable_slots_period_id_fkey"
            columns: ["period_id"]
            isOneToOne: false
            referencedRelation: "school_periods"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "school_timetable_slots_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      schools: {
        Row: {
          address: string | null
          created_at: string
          emis_number: string | null
          id: string
          logo_url: string | null
          motto: string | null
          name: string
          owner_id: string
          primary_color: string
          school_code: string
          secondary_color: string
          staff_code: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          created_at?: string
          emis_number?: string | null
          id?: string
          logo_url?: string | null
          motto?: string | null
          name: string
          owner_id: string
          primary_color?: string
          school_code?: string
          secondary_color?: string
          staff_code?: string
          updated_at?: string
        }
        Update: {
          address?: string | null
          created_at?: string
          emis_number?: string | null
          id?: string
          logo_url?: string | null
          motto?: string | null
          name?: string
          owner_id?: string
          primary_color?: string
          school_code?: string
          secondary_color?: string
          staff_code?: string
          updated_at?: string
        }
        Relationships: []
      }
      screen_time_logs: {
        Row: {
          app_name: string
          category: string
          created_at: string
          date: string
          id: string
          minutes_used: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          app_name?: string
          category?: string
          created_at?: string
          date?: string
          id?: string
          minutes_used?: number
          user_id: string
        }
        Update: {
          app_name?: string
          category?: string
          created_at?: string
          date?: string
          id?: string
          minutes_used?: number
          user_id?: string
        }
        Relationships: []
      }
      service_orders: {
        Row: {
          buyer_id: string
          created_at: string
          id: string
          message: string | null
          seller_id: string
          service_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          buyer_id: string
          created_at?: string
          id?: string
          message?: string | null
          seller_id: string
          service_id: string
          status?: string
        }
        Update: {
          buyer_id?: string
          created_at?: string
          id?: string
          message?: string | null
          seller_id?: string
          service_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "service_orders_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "marketplace_services"
            referencedColumns: ["id"]
          },
        ]
      }
      skill_assessments: {
        Row: {
          assessed_at: string
          evidence: string | null
          id: string
          score: number
          skill: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          assessed_at?: string
          evidence?: string | null
          id?: string
          score?: number
          skill: string
          user_id: string
        }
        Update: {
          assessed_at?: string
          evidence?: string | null
          id?: string
          score?: number
          skill?: string
          user_id?: string
        }
        Relationships: []
      }
      skills_profile: {
        Row: {
          current_level: string | null
          motivation: string | null
          target_role: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          current_level?: string | null
          motivation?: string | null
          target_role?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          current_level?: string | null
          motivation?: string | null
          target_role?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      social_comments: {
        Row: {
          content: string
          created_at: string
          id: string
          post_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          id?: string
          post_id: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          post_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "social_comments_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "social_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      social_posts: {
        Row: {
          content: string
          created_at: string
          id: string
          media_url: string | null
          updated_at: string
          user_id: string
          visibility: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          id?: string
          media_url?: string | null
          updated_at?: string
          user_id: string
          visibility?: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          media_url?: string | null
          updated_at?: string
          user_id?: string
          visibility?: string
        }
        Relationships: []
      }
      social_reactions: {
        Row: {
          created_at: string
          id: string
          post_id: string
          reaction_type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          post_id: string
          reaction_type?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          post_id?: string
          reaction_type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "social_reactions_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "social_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      student_notes: {
        Row: {
          content: string
          course_id: string | null
          cover: string | null
          created_at: string
          folder_id: string | null
          icon: string
          id: string
          is_archived: boolean
          is_favorite: boolean
          lesson_id: string | null
          position: number
          resource_id: string | null
          tags: string[]
          title: string | null
          updated_at: string
          user_id: string
          word_count: number
        }
        ComputedFields: never
        Insert: {
          content?: string
          course_id?: string | null
          cover?: string | null
          created_at?: string
          folder_id?: string | null
          icon?: string
          id?: string
          is_archived?: boolean
          is_favorite?: boolean
          lesson_id?: string | null
          position?: number
          resource_id?: string | null
          tags?: string[]
          title?: string | null
          updated_at?: string
          user_id: string
          word_count?: number
        }
        Update: {
          content?: string
          course_id?: string | null
          cover?: string | null
          created_at?: string
          folder_id?: string | null
          icon?: string
          id?: string
          is_archived?: boolean
          is_favorite?: boolean
          lesson_id?: string | null
          position?: number
          resource_id?: string | null
          tags?: string[]
          title?: string | null
          updated_at?: string
          user_id?: string
          word_count?: number
        }
        Relationships: [
          {
            foreignKeyName: "student_notes_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "student_notes_folder_id_fkey"
            columns: ["folder_id"]
            isOneToOne: false
            referencedRelation: "note_folders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "student_notes_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "lessons"
            referencedColumns: ["id"]
          },
        ]
      }
      study_artifacts: {
        Row: {
          course_id: string | null
          created_at: string
          id: string
          kind: string
          payload: NonNullable<Json>
          resource_id: string | null
          title: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          course_id?: string | null
          created_at?: string
          id?: string
          kind: string
          payload?: NonNullable<Json>
          resource_id?: string | null
          title?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          course_id?: string | null
          created_at?: string
          id?: string
          kind?: string
          payload?: NonNullable<Json>
          resource_id?: string | null
          title?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "study_artifacts_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "study_courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "study_artifacts_resource_id_fkey"
            columns: ["resource_id"]
            isOneToOne: false
            referencedRelation: "study_resources"
            referencedColumns: ["id"]
          },
        ]
      }
      study_chat_messages: {
        Row: {
          content: string
          course_id: string | null
          created_at: string
          id: string
          resource_id: string | null
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          course_id?: string | null
          created_at?: string
          id?: string
          resource_id?: string | null
          role: string
          user_id: string
        }
        Update: {
          content?: string
          course_id?: string | null
          created_at?: string
          id?: string
          resource_id?: string | null
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "study_chat_messages_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "study_courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "study_chat_messages_resource_id_fkey"
            columns: ["resource_id"]
            isOneToOne: false
            referencedRelation: "study_resources"
            referencedColumns: ["id"]
          },
        ]
      }
      study_courses: {
        Row: {
          board: string | null
          color: string | null
          created_at: string
          daily_minutes: number | null
          emoji: string | null
          exam_date: string | null
          grade: string | null
          id: string
          learning_style: string | null
          level: string | null
          name: string
          objectives: string | null
          subject: string | null
          target_grade: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          board?: string | null
          color?: string | null
          created_at?: string
          daily_minutes?: number | null
          emoji?: string | null
          exam_date?: string | null
          grade?: string | null
          id?: string
          learning_style?: string | null
          level?: string | null
          name: string
          objectives?: string | null
          subject?: string | null
          target_grade?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          board?: string | null
          color?: string | null
          created_at?: string
          daily_minutes?: number | null
          emoji?: string | null
          exam_date?: string | null
          grade?: string | null
          id?: string
          learning_style?: string | null
          level?: string | null
          name?: string
          objectives?: string | null
          subject?: string | null
          target_grade?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      study_goals: {
        Row: {
          completed: boolean
          completed_at: string | null
          created_at: string
          current: number
          due_date: string | null
          goal_type: string
          id: string
          target: number
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed?: boolean
          completed_at?: string | null
          created_at?: string
          current?: number
          due_date?: string | null
          goal_type?: string
          id?: string
          target?: number
          title: string
          user_id: string
        }
        Update: {
          completed?: boolean
          completed_at?: string | null
          created_at?: string
          current?: number
          due_date?: string | null
          goal_type?: string
          id?: string
          target?: number
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      study_group_members: {
        Row: {
          group_id: string
          id: string
          joined_at: string
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          group_id: string
          id?: string
          joined_at?: string
          role?: string
          user_id: string
        }
        Update: {
          group_id?: string
          id?: string
          joined_at?: string
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "study_group_members_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "study_groups"
            referencedColumns: ["id"]
          },
        ]
      }
      study_group_messages: {
        Row: {
          content: string
          created_at: string
          group_id: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          group_id: string
          id?: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          group_id?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "study_group_messages_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "study_groups"
            referencedColumns: ["id"]
          },
        ]
      }
      study_groups: {
        Row: {
          created_at: string
          created_by: string
          description: string | null
          grade_level: string | null
          id: string
          is_public: boolean | null
          max_members: number | null
          name: string
          subject: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          description?: string | null
          grade_level?: string | null
          id?: string
          is_public?: boolean | null
          max_members?: number | null
          name: string
          subject?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string
          description?: string | null
          grade_level?: string | null
          id?: string
          is_public?: boolean | null
          max_members?: number | null
          name?: string
          subject?: string | null
        }
        Relationships: []
      }
      study_resources: {
        Row: {
          course_id: string
          created_at: string
          extracted_text: string | null
          id: string
          kind: string
          mime: string | null
          size_bytes: number | null
          source_url: string | null
          storage_path: string | null
          summary: string | null
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          course_id: string
          created_at?: string
          extracted_text?: string | null
          id?: string
          kind?: string
          mime?: string | null
          size_bytes?: number | null
          source_url?: string | null
          storage_path?: string | null
          summary?: string | null
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          course_id?: string
          created_at?: string
          extracted_text?: string | null
          id?: string
          kind?: string
          mime?: string | null
          size_bytes?: number | null
          source_url?: string | null
          storage_path?: string | null
          summary?: string | null
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "study_resources_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "study_courses"
            referencedColumns: ["id"]
          },
        ]
      }
      study_schedules: {
        Row: {
          created_at: string
          days: string[]
          end_time: string
          id: string
          is_active: boolean
          start_time: string
          subject: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          days?: string[]
          end_time: string
          id?: string
          is_active?: boolean
          start_time: string
          subject: string
          user_id: string
        }
        Update: {
          created_at?: string
          days?: string[]
          end_time?: string
          id?: string
          is_active?: boolean
          start_time?: string
          subject?: string
          user_id?: string
        }
        Relationships: []
      }
      study_set_assignment_progress: {
        Row: {
          assignment_id: string
          cards_known: number
          cards_total: number
          id: string
          mastery_percent: number
          note_id: string | null
          quiz_percent: number | null
          started_at: string
          student_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assignment_id: string
          cards_known?: number
          cards_total?: number
          id?: string
          mastery_percent?: number
          note_id?: string | null
          quiz_percent?: number | null
          started_at?: string
          student_id?: string
          updated_at?: string
        }
        Update: {
          assignment_id?: string
          cards_known?: number
          cards_total?: number
          id?: string
          mastery_percent?: number
          note_id?: string | null
          quiz_percent?: number | null
          started_at?: string
          student_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "study_set_assignment_progress_assignment_id_fkey"
            columns: ["assignment_id"]
            isOneToOne: false
            referencedRelation: "study_set_assignments"
            referencedColumns: ["id"]
          },
        ]
      }
      study_set_assignments: {
        Row: {
          class_id: string
          created_at: string
          due_date: string | null
          id: string
          instructions: string
          pack: NonNullable<Json>
          subject: string
          teacher_id: string
          title: string
        }
        ComputedFields: never
        Insert: {
          class_id: string
          created_at?: string
          due_date?: string | null
          id?: string
          instructions?: string
          pack: NonNullable<Json>
          subject?: string
          teacher_id?: string
          title: string
        }
        Update: {
          class_id?: string
          created_at?: string
          due_date?: string | null
          id?: string
          instructions?: string
          pack?: NonNullable<Json>
          subject?: string
          teacher_id?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "study_set_assignments_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
        ]
      }
      submissions: {
        Row: {
          assignment_id: string
          content: string | null
          feedback: string | null
          file_url: string | null
          graded_at: string | null
          id: string
          score: number | null
          submitted_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          assignment_id: string
          content?: string | null
          feedback?: string | null
          file_url?: string | null
          graded_at?: string | null
          id?: string
          score?: number | null
          submitted_at?: string
          user_id: string
        }
        Update: {
          assignment_id?: string
          content?: string | null
          feedback?: string | null
          file_url?: string | null
          graded_at?: string | null
          id?: string
          score?: number | null
          submitted_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "submissions_assignment_id_fkey"
            columns: ["assignment_id"]
            isOneToOne: false
            referencedRelation: "assignments"
            referencedColumns: ["id"]
          },
        ]
      }
      suppressed_emails: {
        Row: {
          created_at: string
          email: string
          id: string
          metadata: Json | null
          reason: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          metadata?: Json | null
          reason: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          metadata?: Json | null
          reason?: string
        }
        Relationships: []
      }
      system_events: {
        Row: {
          created_at: string
          duration_ms: number | null
          event_type: string
          id: string
          message: string | null
          metadata: NonNullable<Json>
          role: string | null
          route: string | null
          severity: string
          user_agent: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          duration_ms?: number | null
          event_type: string
          id?: string
          message?: string | null
          metadata?: NonNullable<Json>
          role?: string | null
          route?: string | null
          severity?: string
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          duration_ms?: number | null
          event_type?: string
          id?: string
          message?: string | null
          metadata?: NonNullable<Json>
          role?: string | null
          route?: string | null
          severity?: string
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      teacher_specializations: {
        Row: {
          bio: string | null
          created_at: string
          grade_levels: string[] | null
          id: string
          qualifications: string | null
          subject: string
          updated_at: string
          user_id: string
          years_experience: number | null
        }
        ComputedFields: never
        Insert: {
          bio?: string | null
          created_at?: string
          grade_levels?: string[] | null
          id?: string
          qualifications?: string | null
          subject: string
          updated_at?: string
          user_id: string
          years_experience?: number | null
        }
        Update: {
          bio?: string | null
          created_at?: string
          grade_levels?: string[] | null
          id?: string
          qualifications?: string | null
          subject?: string
          updated_at?: string
          user_id?: string
          years_experience?: number | null
        }
        Relationships: []
      }
      teacher_team_documents: {
        Row: {
          content: string
          created_at: string
          id: string
          kind: string
          shared_by: string
          tags: string[]
          team_id: string
          title: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          id?: string
          kind: string
          shared_by: string
          tags?: string[]
          team_id: string
          title: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          kind?: string
          shared_by?: string
          tags?: string[]
          team_id?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "teacher_team_documents_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teacher_teams"
            referencedColumns: ["id"]
          },
        ]
      }
      teacher_team_members: {
        Row: {
          display_name: string
          joined_at: string
          team_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          display_name?: string
          joined_at?: string
          team_id: string
          user_id: string
        }
        Update: {
          display_name?: string
          joined_at?: string
          team_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "teacher_team_members_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teacher_teams"
            referencedColumns: ["id"]
          },
        ]
      }
      teacher_teams: {
        Row: {
          created_at: string
          id: string
          join_code: string
          name: string
          owner_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          join_code: string
          name: string
          owner_id: string
        }
        Update: {
          created_at?: string
          id?: string
          join_code?: string
          name?: string
          owner_id?: string
        }
        Relationships: []
      }
      teaching_resources: {
        Row: {
          created_at: string
          description: string | null
          downloads: number
          external_url: string | null
          file_url: string | null
          grade_level: string | null
          id: string
          owner_id: string
          resource_type: string
          source: string | null
          subject: string | null
          tags: string[] | null
          title: string
          updated_at: string
          visibility: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          downloads?: number
          external_url?: string | null
          file_url?: string | null
          grade_level?: string | null
          id?: string
          owner_id: string
          resource_type?: string
          source?: string | null
          subject?: string | null
          tags?: string[] | null
          title: string
          updated_at?: string
          visibility?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          downloads?: number
          external_url?: string | null
          file_url?: string | null
          grade_level?: string | null
          id?: string
          owner_id?: string
          resource_type?: string
          source?: string | null
          subject?: string | null
          tags?: string[] | null
          title?: string
          updated_at?: string
          visibility?: string
        }
        Relationships: []
      }
      user_badges: {
        Row: {
          badge_id: string
          earned_at: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          badge_id: string
          earned_at?: string
          id?: string
          user_id: string
        }
        Update: {
          badge_id?: string
          earned_at?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_badges_badge_id_fkey"
            columns: ["badge_id"]
            isOneToOne: false
            referencedRelation: "badges"
            referencedColumns: ["id"]
          },
        ]
      }
      user_favorites: {
        Row: {
          created_at: string
          icon: string | null
          id: string
          label: string
          url: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          icon?: string | null
          id?: string
          label: string
          url: string
          user_id?: string
        }
        Update: {
          created_at?: string
          icon?: string | null
          id?: string
          label?: string
          url?: string
          user_id?: string
        }
        Relationships: []
      }
      user_follows: {
        Row: {
          created_at: string
          follower_id: string
          following_id: string
          id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          follower_id: string
          following_id: string
          id?: string
        }
        Update: {
          created_at?: string
          follower_id?: string
          following_id?: string
          id?: string
        }
        Relationships: []
      }
      user_materials: {
        Row: {
          category: string | null
          created_at: string
          description: string | null
          file_path: string
          file_size_bytes: number | null
          file_type: string | null
          grade: string | null
          id: string
          subject: string | null
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          created_at?: string
          description?: string | null
          file_path: string
          file_size_bytes?: number | null
          file_type?: string | null
          grade?: string | null
          id?: string
          subject?: string | null
          title: string
          user_id: string
        }
        Update: {
          category?: string | null
          created_at?: string
          description?: string | null
          file_path?: string
          file_size_bytes?: number | null
          file_type?: string | null
          grade?: string | null
          id?: string
          subject?: string | null
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      user_progress_snapshots: {
        Row: {
          created_at: string
          id: string
          kind: string
          payload: NonNullable<Json>
          progress: number
          ref_key: string
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          kind: string
          payload?: NonNullable<Json>
          progress?: number
          ref_key: string
          title?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          kind?: string
          payload?: NonNullable<Json>
          progress?: number
          ref_key?: string
          title?: string
          updated_at?: string
          user_id?: string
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
      user_stats: {
        Row: {
          current_streak: number
          edu_coins: number
          last_activity_date: string | null
          level: number
          longest_streak: number
          total_focus_minutes: number
          total_lessons_completed: number
          total_quizzes_passed: number
          updated_at: string
          user_id: string
          xp: number
        }
        ComputedFields: never
        Insert: {
          current_streak?: number
          edu_coins?: number
          last_activity_date?: string | null
          level?: number
          longest_streak?: number
          total_focus_minutes?: number
          total_lessons_completed?: number
          total_quizzes_passed?: number
          updated_at?: string
          user_id: string
          xp?: number
        }
        Update: {
          current_streak?: number
          edu_coins?: number
          last_activity_date?: string | null
          level?: number
          longest_streak?: number
          total_focus_minutes?: number
          total_lessons_completed?: number
          total_quizzes_passed?: number
          updated_at?: string
          user_id?: string
          xp?: number
        }
        Relationships: []
      }
      user_timetables: {
        Row: {
          color: string | null
          created_at: string
          day_of_week: number
          end_time: string
          id: string
          is_block_apps: boolean | null
          location: string | null
          notes: string | null
          start_time: string
          subject: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          color?: string | null
          created_at?: string
          day_of_week: number
          end_time: string
          id?: string
          is_block_apps?: boolean | null
          location?: string | null
          notes?: string | null
          start_time: string
          subject: string
          updated_at?: string
          user_id: string
        }
        Update: {
          color?: string | null
          created_at?: string
          day_of_week?: number
          end_time?: string
          id?: string
          is_block_apps?: boolean | null
          location?: string | null
          notes?: string | null
          start_time?: string
          subject?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_youtube_channels: {
        Row: {
          channel_id: string | null
          channel_name: string | null
          channel_url: string
          created_at: string
          id: string
          is_active: boolean | null
          kind: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          channel_id?: string | null
          channel_name?: string | null
          channel_url: string
          created_at?: string
          id?: string
          is_active?: boolean | null
          kind?: string | null
          user_id: string
        }
        Update: {
          channel_id?: string | null
          channel_name?: string | null
          channel_url?: string
          created_at?: string
          id?: string
          is_active?: boolean | null
          kind?: string | null
          user_id?: string
        }
        Relationships: []
      }
      venture_cofounder_matches: {
        Row: {
          created_at: string
          id: string
          message: string | null
          skills: string[] | null
          status: string | null
          target_user_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          message?: string | null
          skills?: string[] | null
          status?: string | null
          target_user_id?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          message?: string | null
          skills?: string[] | null
          status?: string | null
          target_user_id?: string | null
          user_id?: string
        }
        Relationships: []
      }
      venture_financials: {
        Row: {
          amount: number
          category: string | null
          created_at: string
          description: string | null
          id: string
          transaction_date: string
          type: string
          user_id: string
          venture_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount?: number
          category?: string | null
          created_at?: string
          description?: string | null
          id?: string
          transaction_date?: string
          type?: string
          user_id: string
          venture_id?: string | null
        }
        Update: {
          amount?: number
          category?: string | null
          created_at?: string
          description?: string | null
          id?: string
          transaction_date?: string
          type?: string
          user_id?: string
          venture_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "venture_financials_venture_id_fkey"
            columns: ["venture_id"]
            isOneToOne: false
            referencedRelation: "ventures"
            referencedColumns: ["id"]
          },
        ]
      }
      ventures: {
        Row: {
          created_at: string
          description: string | null
          funding_amount: number | null
          funding_status: string | null
          id: string
          name: string
          notes: string | null
          progress: number | null
          sector: string | null
          stage: string | null
          team_size: number | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          funding_amount?: number | null
          funding_status?: string | null
          id?: string
          name: string
          notes?: string | null
          progress?: number | null
          sector?: string | null
          stage?: string | null
          team_size?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          description?: string | null
          funding_amount?: number | null
          funding_status?: string | null
          id?: string
          name?: string
          notes?: string | null
          progress?: number | null
          sector?: string | null
          stage?: string | null
          team_size?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      video_room_participants: {
        Row: {
          id: string
          joined_at: string
          left_at: string | null
          room_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          joined_at?: string
          left_at?: string | null
          room_id: string
          user_id: string
        }
        Update: {
          id?: string
          joined_at?: string
          left_at?: string | null
          room_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "video_room_participants_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "video_rooms"
            referencedColumns: ["id"]
          },
        ]
      }
      video_rooms: {
        Row: {
          created_at: string
          description: string | null
          ended_at: string | null
          ended_by: string | null
          host_id: string
          id: string
          is_recording: boolean
          provider: string
          recording_url: string | null
          room_code: string
          scheduled_at: string | null
          scope: string
          scope_id: string | null
          started_at: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          ended_at?: string | null
          ended_by?: string | null
          host_id: string
          id?: string
          is_recording?: boolean
          provider?: string
          recording_url?: string | null
          room_code?: string
          scheduled_at?: string | null
          scope?: string
          scope_id?: string | null
          started_at?: string | null
          title: string
        }
        Update: {
          created_at?: string
          description?: string | null
          ended_at?: string | null
          ended_by?: string | null
          host_id?: string
          id?: string
          is_recording?: boolean
          provider?: string
          recording_url?: string | null
          room_code?: string
          scheduled_at?: string | null
          scope?: string
          scope_id?: string | null
          started_at?: string | null
          title?: string
        }
        Relationships: []
      }
    }
    Views: {
      ctf_leaderboard: {
        Row: {
          category: string | null
          challenge_name: string | null
          created_at: string | null
          id: string | null
          is_correct: boolean | null
          points: number | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          challenge_name?: string | null
          created_at?: string | null
          id?: string | null
          is_correct?: boolean | null
          points?: number | null
          user_id?: string | null
        }
        Update: {
          category?: string | null
          challenge_name?: string | null
          created_at?: string | null
          id?: string | null
          is_correct?: boolean | null
          points?: number | null
          user_id?: string | null
        }
        Relationships: []
      }
      leaderboard_view: {
        Row: {
          current_streak: number | null
          level: number | null
          longest_streak: number | null
          total_focus_minutes: number | null
          total_lessons_completed: number | null
          total_quizzes_passed: number | null
          user_id: string | null
          xp: number | null
        }
        ComputedFields: never
        Insert: {
          current_streak?: number | null
          level?: number | null
          longest_streak?: number | null
          total_focus_minutes?: number | null
          total_lessons_completed?: number | null
          total_quizzes_passed?: number | null
          user_id?: string | null
          xp?: number | null
        }
        Update: {
          current_streak?: number | null
          level?: number | null
          longest_streak?: number | null
          total_focus_minutes?: number | null
          total_lessons_completed?: number | null
          total_quizzes_passed?: number | null
          user_id?: string | null
          xp?: number | null
        }
        Relationships: []
      }
      past_paper_search_records: {
        Row: {
          answer: string | null
          diagram_path: string | null
          external_url: string | null
          grade: string | null
          id: string | null
          marks: number | null
          page_end: number | null
          page_start: number | null
          paper_label: string | null
          question: string | null
          question_number: string | null
          review_status: string | null
          subject: string | null
          subtopic: string | null
          topic: string | null
          year: number | null
        }
        ComputedFields: never
        Relationships: []
      }
    }
    Functions: {
      award_xp: {
        Args: { p_coins?: number; p_user_id: string; p_xp: number }
        Returns: undefined
      }
      calculate_user_streak: { Args: { p_user_id: string }; Returns: number }
      can_manage_result_batch: { Args: { _batch_id: string }; Returns: boolean }
      can_read_connected_profile: {
        Args: { _profile_id: string }
        Returns: boolean
      }
      can_read_result_batch: { Args: { _batch_id: string }; Returns: boolean }
      can_study_assignment: { Args: { _id: string }; Returns: boolean }
      contribution_vote_counts: {
        Args: { _ids: string[] }
        Returns: {
          contribution_id: string
          votes: number
        }[]
      }
      create_guardian_link_code: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      create_parent_invite_for_student: {
        Args: { _student_id: string }
        Returns: string
      }
      create_result_batch: {
        Args: {
          _certificate?: number
          _class_id: string
          _kind: string
          _maximum: number
          _pass: number
          _school_id: string
          _term: string
          _title: string
          _year: number
        }
        Returns: string
      }
      create_teacher_team: { Args: { _name: string }; Returns: string }
      delete_email: {
        Args: { message_id: number; queue_name: string }
        Returns: boolean
      }
      email_queue_dispatch: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      enqueue_email: {
        Args: { payload: Json; queue_name: string }
        Returns: number
      }
      ensure_class_join_code: { Args: { _class_id: string }; Returns: string }
      get_assessment_answer_key: {
        Args: { _assessment_id: string }
        Returns: {
          correct_answer: string
          explanation: string
          question_id: string
        }[]
      }
      get_assessment_review: {
        Args: { _attempt_id: string }
        Returns: {
          correct_answer: string
          explanation: string
          options: Json
          order_index: number
          points: number
          question_id: string
          question_text: string
        }[]
      }
      get_class_roster: {
        Args: { _class_id: string }
        Returns: {
          entries_count: number
          full_name: string
          guardian_linked: boolean
          mastered_count: number
          student_id: string
        }[]
      }
      get_feature_flags: {
        Args: Record<PropertyKey, never>
        Returns: {
          allowed_roles: string[]
          enabled: boolean
          key: string
          rollout_percentage: number
        }[]
      }
      get_guardian_link_contact: {
        Args: { _link_id: string }
        Returns: {
          email: string
          phone: string
        }[]
      }
      get_mentor_contact_email: {
        Args: { _mentor_id: string }
        Returns: string
      }
      get_my_profile: {
        Args: Record<PropertyKey, never>
        Returns: {
          app_block_consent: boolean | null
          avatar_url: string | null
          bio: string | null
          career_interest: string | null
          created_at: string
          date_of_birth: string | null
          device_setup_complete: boolean
          education_level: string | null
          exam_target: string | null
          exam_year: number | null
          favorite_subjects: string[] | null
          full_name: string | null
          grade: string | null
          grades_taught: string[] | null
          guardian_contact: string | null
          guardian_details: Json | null
          id: string
          institution_name: string | null
          institution_type: string | null
          learning_goals_detailed: Json | null
          learning_style: string | null
          num_children: number | null
          onboarding_extras_complete: boolean | null
          phone: string | null
          preferred_language: string | null
          program_of_study: string | null
          province: string | null
          relationship_to_child: string | null
          role: Database["public"]["Enums"]["app_role"]
          school: string | null
          school_emis_number: string | null
          study_goals: string | null
          subjects: string[] | null
          subjects_taught: string[] | null
          teacher_qualification: string | null
          teacher_setup_complete: boolean
          theme_preference: string | null
          ts_number: string | null
          updated_at: string
          year_of_study: string | null
          years_experience: number | null
        }[]
        SetofOptions: {
          from: "*"
          to: "profiles"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      get_my_school: {
        Args: Record<PropertyKey, never>
        Returns: {
          address: string | null
          created_at: string
          emis_number: string | null
          id: string
          logo_url: string | null
          motto: string | null
          name: string
          owner_id: string
          primary_color: string
          school_code: string
          secondary_color: string
          staff_code: string
          updated_at: string
        }[]
        SetofOptions: {
          from: "*"
          to: "schools"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      get_ngo_partnership_contact: {
        Args: { _partnership_id: string }
        Returns: string
      }
      get_notebook_sources: {
        Args: { _note_ids: string[] }
        Returns: {
          content: string
          id: string
          title: string
          updated_at: string
          word_count: number
        }[]
      }
      get_partner_school_contact: {
        Args: { _school_id: string }
        Returns: {
          contact_person: string
          contact_phone: string
        }[]
      }
      get_platform_stats: { Args: Record<PropertyKey, never>; Returns: Json }
      get_school_command: { Args: { _school_id: string }; Returns: Json }
      get_school_overview: { Args: { _school: string }; Returns: Json }
      get_student_home_snapshot: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      get_teacher_guardian_recipients: {
        Args: { _student_id: string }
        Returns: string[]
      }
      grade_assessment_attempt: {
        Args: {
          _answers: Json
          _assessment_id: string
          _time_spent_minutes?: number
        }
        Returns: {
          attempt_id: string
          earned_points: number
          passed: boolean
          score: number
          total_points: number
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      increment_resource_download: {
        Args: { _resource_id: string }
        Returns: undefined
      }
      is_class_learner: { Args: { _class_id: string }; Returns: boolean }
      is_group_member: {
        Args: { _group_id: string; _user_id: string }
        Returns: boolean
      }
      is_platform_admin: { Args: { _user_id: string }; Returns: boolean }
      is_school_member: {
        Args: { _school_id: string; _user_id: string }
        Returns: boolean
      }
      is_school_staff: {
        Args: { _school_id: string; _user_id: string }
        Returns: boolean
      }
      is_teaching_account: { Args: { _user: string }; Returns: boolean }
      is_team_member: { Args: { _team_id: string }; Returns: boolean }
      join_class_with_code: { Args: { _code: string }; Returns: string }
      join_school_with_code: { Args: { _code: string }; Returns: string }
      join_teacher_team: { Args: { _code: string }; Returns: string }
      mark_parent_update_read: { Args: { _id: string }; Returns: undefined }
      move_to_dlq: {
        Args: {
          dlq_name: string
          message_id: number
          payload: Json
          source_queue: string
        }
        Returns: number
      }
      my_school_timetable: {
        Args: { _week_start: string }
        Returns: {
          change: string
          class_name: string
          cover_name: string
          end_time: string
          lesson_date: string
          mine: string
          note: string
          period_label: string
          room: string
          slot_id: string
          start_time: string
          subject: string
          teacher_name: string
        }[]
      }
      owns_study_assignment: { Args: { _id: string }; Returns: boolean }
      owns_team: { Args: { _team_id: string }; Returns: boolean }
      read_email_batch: {
        Args: { batch_size: number; queue_name: string; vt: number }
        Returns: {
          message: Json
          msg_id: number
          read_ct: number
        }[]
      }
      redeem_guardian_link_code: { Args: { _code: string }; Returns: string }
      result_batch_summary: { Args: { _batch_id: string }; Returns: Json }
      revoke_achievement_certificate: {
        Args: { _id: string; _reason: string }
        Returns: undefined
      }
      save_result_marks: {
        Args: { _batch_id: string; _entries: Json }
        Returns: undefined
      }
      school_attendance_report: {
        Args: { _from: string; _school_id: string; _to: string }
        Returns: {
          absent: number
          class_id: string
          class_name: string
          excused: number
          late: number
          learners: number
          present: number
          teacher_name: string
        }[]
      }
      school_classes_overview: {
        Args: { _school_id: string }
        Returns: {
          class_id: string
          class_name: string
          enrolled: number
          grade: string
          marked_today: number
          present_today: number
          register_learners: number
          subject: string
          teacher_name: string
        }[]
      }
      school_staff_directory: {
        Args: { _offset?: number; _school_id: string }
        Returns: {
          full_name: string
          staff_number: string
          staff_position: string
          subjects: string
          user_id: string
        }[]
      }
      school_timetable_setup: { Args: { _school_id: string }; Returns: Json }
      school_workspace_roster: {
        Args: { _offset?: number; _school_id: string }
        Returns: {
          full_name: string
          grade: string
          member_role: string
          user_id: string
        }[]
      }
      school_workspace_summary: { Args: { _school_id: string }; Returns: Json }
      search_my_notes: {
        Args: { _limit?: number; _q: string }
        Returns: {
          content: string
          course_id: string | null
          cover: string | null
          created_at: string
          folder_id: string | null
          icon: string
          id: string
          is_archived: boolean
          is_favorite: boolean
          lesson_id: string | null
          position: number
          resource_id: string | null
          tags: string[]
          title: string | null
          updated_at: string
          user_id: string
          word_count: number
        }[]
        SetofOptions: {
          from: "*"
          to: "student_notes"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      teacher_owns_class: { Args: { _class_id: string }; Returns: boolean }
      team_teacher_name: { Args: { _user: string }; Returns: string }
      transition_result_batch: {
        Args: { _action: string; _batch_id: string; _note?: string }
        Returns: undefined
      }
      update_school_staff: {
        Args: {
          _position: string
          _school_id: string
          _staff_number: string
          _subjects: string
          _user_id: string
        }
        Returns: undefined
      }
    }
    Enums: {
      app_role:
        | "student"
        | "teacher"
        | "guardian"
        | "institution"
        | "ministry"
        | "doctor"
        | "entrepreneur"
        | "developer"
        | "skills"
        | "cybersecurity"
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
        "student",
        "teacher",
        "guardian",
        "institution",
        "ministry",
        "doctor",
        "entrepreneur",
        "developer",
        "skills",
        "cybersecurity",
      ],
    },
  },
} as const
