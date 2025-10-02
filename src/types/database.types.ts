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
      websites: {
        Row: {
          id: string
          title: string
          description: string
          url: string
          preview_image_url: string | null
          category: string
          tags: string[]
          creator_id: string | null
          creator_name: string | null
          creator_avatar_url: string | null
          likes_count: number
          views_count: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          title: string
          description: string
          url: string
          preview_image_url?: string | null
          category: string
          tags?: string[]
          creator_id?: string | null
          creator_name?: string | null
          creator_avatar_url?: string | null
          likes_count?: number
          views_count?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          title?: string
          description?: string
          url?: string
          preview_image_url?: string | null
          category?: string
          tags?: string[]
          creator_id?: string | null
          creator_name?: string | null
          creator_avatar_url?: string | null
          likes_count?: number
          views_count?: number
          created_at?: string
          updated_at?: string
        }
      }
      likes: {
        Row: {
          id: string
          user_id: string
          website_id: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          website_id: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          website_id?: string
          created_at?: string
        }
      }
      comments: {
        Row: {
          id: string
          website_id: string
          user_id: string
          user_name: string
          user_avatar_url: string | null
          content: string
          parent_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          website_id: string
          user_id: string
          user_name: string
          user_avatar_url?: string | null
          content: string
          parent_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          website_id?: string
          user_id?: string
          user_name?: string
          user_avatar_url?: string | null
          content?: string
          parent_id?: string | null
          created_at?: string
          updated_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}

export type Website = Database['public']['Tables']['websites']['Row']
export type WebsiteInsert = Database['public']['Tables']['websites']['Insert']
export type WebsiteUpdate = Database['public']['Tables']['websites']['Update']
export type Like = Database['public']['Tables']['likes']['Row']
export type Comment = Database['public']['Tables']['comments']['Row']
export type CommentInsert = Database['public']['Tables']['comments']['Insert']

export const CATEGORIES = [
  '교수학습',
  '평가',
  '기록',
  '행정',
  '소통',
  '자료관리',
  '학급운영',
  '기타',
] as const

export type Category = typeof CATEGORIES[number]