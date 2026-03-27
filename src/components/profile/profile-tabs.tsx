import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { FeedTab } from '@/components/profile/tabs/feed-tab'
import { PitchDeckTab } from '@/components/profile/tabs/pitch-deck-tab'
import { BmcTab } from '@/components/profile/tabs/bmc-tab'
import { DemoTab } from '@/components/profile/tabs/demo-tab'
import type {
  ProfileData,
  FounderProfileData,
  VcProfileData,
} from '@/types/profile.types'

interface ProfileTabsProps {
  profile: ProfileData
  isOwnProfile: boolean
  onSave: (updates: Record<string, unknown>) => Promise<{ error?: string }>
}

function TabPlaceholder({ message }: { message: string }) {
  return (
    <div className="flex min-h-[200px] items-center justify-center rounded-xl border border-border bg-surface p-8">
      <p className="text-center text-sm text-text-muted">{message}</p>
    </div>
  )
}

export function ProfileTabs({ profile, isOwnProfile, onSave }: ProfileTabsProps) {
  if (profile.role === 'founder') {
    return (
      <FounderTabs
        profile={profile as FounderProfileData}
        isOwnProfile={isOwnProfile}
        onSave={onSave}
      />
    )
  }
  return <VcTabs profile={profile as VcProfileData} isOwnProfile={isOwnProfile} />
}

function FounderTabs({
  profile,
  isOwnProfile,
  onSave,
}: {
  profile: FounderProfileData
  isOwnProfile: boolean
  onSave: (updates: Record<string, unknown>) => Promise<{ error?: string }>
}) {
  return (
    <Tabs defaultValue="feed">
      <TabsList
        variant="line"
        className="w-full justify-start gap-0 overflow-x-auto bg-transparent scrollbar-hide"
      >
        <TabsTrigger
          value="feed"
          className="text-text-secondary data-[active]:text-gold data-[active]:after:bg-gold"
        >
          Feed
        </TabsTrigger>
        <TabsTrigger
          value="pitch-deck"
          className="text-text-secondary data-[active]:text-gold data-[active]:after:bg-gold"
        >
          Pitch Deck
        </TabsTrigger>
        <TabsTrigger
          value="bmc"
          className="text-text-secondary data-[active]:text-gold data-[active]:after:bg-gold"
        >
          BMC
        </TabsTrigger>
        <TabsTrigger
          value="demo"
          className="text-text-secondary data-[active]:text-gold data-[active]:after:bg-gold"
        >
          Demo
        </TabsTrigger>
      </TabsList>

      <TabsContent value="feed">
        <FeedTab founderId={profile.id} isOwnProfile={isOwnProfile} />
      </TabsContent>
      <TabsContent value="pitch-deck">
        <PitchDeckTab profile={profile} isOwnProfile={isOwnProfile} onSave={onSave} />
      </TabsContent>
      <TabsContent value="bmc">
        <BmcTab founderId={profile.id} isOwnProfile={isOwnProfile} />
      </TabsContent>
      <TabsContent value="demo">
        <DemoTab profile={profile} isOwnProfile={isOwnProfile} onSave={onSave} />
      </TabsContent>
    </Tabs>
  )
}

function VcTabs({
  profile,
  isOwnProfile,
}: {
  profile: VcProfileData
  isOwnProfile: boolean
}) {
  const companies = profile.portfolio_companies ?? []

  return (
    <Tabs defaultValue="portfolio">
      <TabsList
        variant="line"
        className="w-full justify-start gap-0 overflow-x-auto bg-transparent scrollbar-hide"
      >
        <TabsTrigger
          value="portfolio"
          className="text-text-secondary data-[active]:text-gold data-[active]:after:bg-gold"
        >
          Portfolio
        </TabsTrigger>
        <TabsTrigger
          value="sent-offers"
          className="text-text-secondary data-[active]:text-gold data-[active]:after:bg-gold"
        >
          Sent Offers
        </TabsTrigger>
      </TabsList>

      <TabsContent value="portfolio">
        {companies.length > 0 ? (
          <div className="flex flex-wrap gap-2 rounded-xl border border-border bg-surface p-6">
            {companies.map((company) => (
              <Badge key={company} variant="outline" className="text-sm">
                {company}
              </Badge>
            ))}
          </div>
        ) : (
          <TabPlaceholder
            message={
              isOwnProfile
                ? "Your portfolio is looking empty. Time to shoot some shots. 🎯"
                : "This VC hasn't added portfolio companies yet."
            }
          />
        )}
      </TabsContent>
      <TabsContent value="sent-offers">
        <TabPlaceholder
          message={
            isOwnProfile
              ? "You haven't shot your shot yet. Feeling shy? 😏"
              : 'Offer history is private.'
          }
        />
      </TabsContent>
    </Tabs>
  )
}
