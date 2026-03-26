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
          role: 'founder' | 'vc'
          display_name: string | null
          avatar_url: string | null
          cover_url: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          role: 'founder' | 'vc'
          display_name?: string | null
          avatar_url?: string | null
          cover_url?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          role?: 'founder' | 'vc'
          display_name?: string | null
          avatar_url?: string | null
          cover_url?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      founder_profiles: {
        Row: {
          id: string
          startup_name: string
          tagline: string | null
          industry: string[]
          funding_stage: 'pre-seed' | 'seed' | 'series-a' | 'series-b+' | null
          target_raise: number
          total_raised: number
          phone_number: string | null
          pitch_deck_url: string | null
          demo_url: string | null
          heat_score: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          startup_name?: string
          tagline?: string | null
          industry?: string[]
          funding_stage?: 'pre-seed' | 'seed' | 'series-a' | 'series-b+' | null
          target_raise?: number
          total_raised?: number
          phone_number?: string | null
          pitch_deck_url?: string | null
          demo_url?: string | null
          heat_score?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          startup_name?: string
          tagline?: string | null
          industry?: string[]
          funding_stage?: 'pre-seed' | 'seed' | 'series-a' | 'series-b+' | null
          target_raise?: number
          total_raised?: number
          phone_number?: string | null
          pitch_deck_url?: string | null
          demo_url?: string | null
          heat_score?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'founder_profiles_id_fkey'
            columns: ['id']
            isOneToOne: true
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
        ]
      }
      vc_profiles: {
        Row: {
          id: string
          fund_name: string
          check_size_min: number
          check_size_max: number
          investment_thesis: string | null
          portfolio_companies: string[]
          location: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          fund_name?: string
          check_size_min?: number
          check_size_max?: number
          investment_thesis?: string | null
          portfolio_companies?: string[]
          location?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          fund_name?: string
          check_size_min?: number
          check_size_max?: number
          investment_thesis?: string | null
          portfolio_companies?: string[]
          location?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'vc_profiles_id_fkey'
            columns: ['id']
            isOneToOne: true
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
        ]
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
    CompositeTypes: {
      [_ in never]: never
    }
  }
}
