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
      profiles: {
        Row: {
          id: string
          full_name: string | null
          avatar_url: string | null
          ai_provider: string | null
          api_keys: Json | null
          created_at: string
        }
        Insert: {
          id: string
          full_name?: string | null
          avatar_url?: string | null
          ai_provider?: string | null
          api_keys?: Json | null
          created_at?: string
        }
        Update: {
          id?: string
          full_name?: string | null
          avatar_url?: string | null
          ai_provider?: string | null
          api_keys?: Json | null
          created_at?: string
        }
      }
      topics: {
        Row: {
          id: string
          user_id: string
          title: string
          description: string | null
          reference_url: string | null
          tags: string[] | null
          category: string | null
          priority: 'high' | 'medium' | 'low' | null
          status: 'draft' | 'used' | 'archived'
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          title: string
          description?: string | null
          reference_url?: string | null
          tags?: string[] | null
          category?: string | null
          priority?: 'high' | 'medium' | 'low' | null
          status?: 'draft' | 'used' | 'archived'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          title?: string
          description?: string | null
          reference_url?: string | null
          tags?: string[] | null
          category?: string | null
          priority?: 'high' | 'medium' | 'low' | null
          status?: 'draft' | 'used' | 'archived'
          created_at?: string
          updated_at?: string
        }
      }
      notes: {
        Row: {
          id: string
          user_id: string
          topic_id: string | null
          title: string
          content: string | null
          cover_image_url: string | null
          template_id: string | null
          tags: string[] | null
          status: 'draft' | 'scheduled' | 'published'
          scheduled_at: string | null
          published_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          topic_id?: string | null
          title: string
          content?: string | null
          cover_image_url?: string | null
          template_id?: string | null
          tags?: string[] | null
          status?: 'draft' | 'scheduled' | 'published'
          scheduled_at?: string | null
          published_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          topic_id?: string | null
          title?: string
          content?: string | null
          cover_image_url?: string | null
          template_id?: string | null
          tags?: string[] | null
          status?: 'draft' | 'scheduled' | 'published'
          scheduled_at?: string | null
          published_at?: string | null
          created_at?: string
          updated_at?: string
        }
      }
    }
  }
}
