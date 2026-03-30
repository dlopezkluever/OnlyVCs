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
          demo_description: string | null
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
          demo_description?: string | null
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
          demo_description?: string | null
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
      posts: {
        Row: {
          id: string
          founder_id: string
          content_type: 'text' | 'image' | 'video'
          text_content: string | null
          media_url: string | null
          created_at: string
        }
        Insert: {
          id?: string
          founder_id: string
          content_type: 'text' | 'image' | 'video'
          text_content?: string | null
          media_url?: string | null
          created_at?: string
        }
        Update: {
          founder_id?: string
          content_type?: 'text' | 'image' | 'video'
          text_content?: string | null
          media_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: 'posts_founder_id_fkey'
            columns: ['founder_id']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
        ]
      }
      reactions: {
        Row: {
          id: string
          post_id: string
          user_id: string
          reaction_type: 'interested' | 'bullish' | 'watching'
          created_at: string
        }
        Insert: {
          id?: string
          post_id: string
          user_id: string
          reaction_type: 'interested' | 'bullish' | 'watching'
          created_at?: string
        }
        Update: {
          post_id?: string
          user_id?: string
          reaction_type?: 'interested' | 'bullish' | 'watching'
        }
        Relationships: [
          {
            foreignKeyName: 'reactions_post_id_fkey'
            columns: ['post_id']
            isOneToOne: false
            referencedRelation: 'posts'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'reactions_user_id_fkey'
            columns: ['user_id']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
        ]
      }
      comments: {
        Row: {
          id: string
          post_id: string
          user_id: string
          parent_id: string | null
          content: string
          created_at: string
        }
        Insert: {
          id?: string
          post_id: string
          user_id: string
          parent_id?: string | null
          content: string
          created_at?: string
        }
        Update: {
          post_id?: string
          user_id?: string
          parent_id?: string | null
          content?: string
        }
        Relationships: [
          {
            foreignKeyName: 'comments_post_id_fkey'
            columns: ['post_id']
            isOneToOne: false
            referencedRelation: 'posts'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'comments_user_id_fkey'
            columns: ['user_id']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'comments_parent_id_fkey'
            columns: ['parent_id']
            isOneToOne: false
            referencedRelation: 'comments'
            referencedColumns: ['id']
          },
        ]
      }
      bmc: {
        Row: {
          id: string
          founder_id: string
          problem: string | null
          solution: string | null
          key_partners: string | null
          key_activities: string | null
          value_propositions: string | null
          customer_relationships: string | null
          customer_segments: string | null
          channels: string | null
          revenue_streams: string | null
          cost_structure: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          founder_id: string
          problem?: string | null
          solution?: string | null
          key_partners?: string | null
          key_activities?: string | null
          value_propositions?: string | null
          customer_relationships?: string | null
          customer_segments?: string | null
          channels?: string | null
          revenue_streams?: string | null
          cost_structure?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          founder_id?: string
          problem?: string | null
          solution?: string | null
          key_partners?: string | null
          key_activities?: string | null
          value_propositions?: string | null
          customer_relationships?: string | null
          customer_segments?: string | null
          channels?: string | null
          revenue_streams?: string | null
          cost_structure?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'bmc_founder_id_fkey'
            columns: ['founder_id']
            isOneToOne: true
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
        ]
      }
      offers: {
        Row: {
          id: string
          vc_id: string
          founder_id: string
          status: 'pending' | 'accepted' | 'declined'
          amount: number
          deal_type: 'equity' | 'cash-equity-hybrid' | 'royalty' | 'contingent' | 'safe' | 'convertible'
          equity_percent: number | null
          cash_amount: number | null
          repayment_cap: number | null
          revenue_share_percent: number | null
          milestone_description: string | null
          trigger_condition: string | null
          valuation_cap: number | null
          discount_rate: number | null
          meeting_slot_1: string | null
          meeting_slot_2: string | null
          meeting_slot_3: string | null
          meeting_location: string | null
          personal_note: string | null
          is_read: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          vc_id: string
          founder_id: string
          status?: 'pending' | 'accepted' | 'declined'
          amount: number
          deal_type: 'equity' | 'cash-equity-hybrid' | 'royalty' | 'contingent' | 'safe' | 'convertible'
          equity_percent?: number | null
          cash_amount?: number | null
          repayment_cap?: number | null
          revenue_share_percent?: number | null
          milestone_description?: string | null
          trigger_condition?: string | null
          valuation_cap?: number | null
          discount_rate?: number | null
          meeting_slot_1?: string | null
          meeting_slot_2?: string | null
          meeting_slot_3?: string | null
          meeting_location?: string | null
          personal_note?: string | null
          is_read?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          vc_id?: string
          founder_id?: string
          status?: 'pending' | 'accepted' | 'declined'
          amount?: number
          deal_type?: 'equity' | 'cash-equity-hybrid' | 'royalty' | 'contingent' | 'safe' | 'convertible'
          equity_percent?: number | null
          cash_amount?: number | null
          repayment_cap?: number | null
          revenue_share_percent?: number | null
          milestone_description?: string | null
          trigger_condition?: string | null
          valuation_cap?: number | null
          discount_rate?: number | null
          meeting_slot_1?: string | null
          meeting_slot_2?: string | null
          meeting_slot_3?: string | null
          meeting_location?: string | null
          personal_note?: string | null
          is_read?: boolean
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'offers_vc_id_fkey'
            columns: ['vc_id']
            isOneToOne: false
            referencedRelation: 'vc_profiles'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'offers_founder_id_fkey'
            columns: ['founder_id']
            isOneToOne: false
            referencedRelation: 'founder_profiles'
            referencedColumns: ['id']
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      accept_offer: {
        Args: { offer_id: string }
        Returns: undefined
      }
      decline_offer: {
        Args: { offer_id: string }
        Returns: undefined
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}
