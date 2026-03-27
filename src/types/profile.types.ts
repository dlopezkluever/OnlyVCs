import type { Database } from './database.types'

type ProfileRow = Database['public']['Tables']['profiles']['Row']
type FounderRow = Database['public']['Tables']['founder_profiles']['Row']
type VcRow = Database['public']['Tables']['vc_profiles']['Row']

export type FounderProfileData = ProfileRow & {
  role: 'founder'
} & FounderRow

export type VcProfileData = ProfileRow & {
  role: 'vc'
} & VcRow

export type ProfileData = FounderProfileData | VcProfileData

export interface ProfileStat {
  label: string
  value: string
  emoji?: string
}
