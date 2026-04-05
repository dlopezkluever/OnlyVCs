import { Outlet } from 'react-router'
import { Toaster } from 'sonner'

import { Sidebar } from '@/components/layout/sidebar'
import { BottomTabBar } from '@/components/layout/bottom-tab-bar'
import { useOfferCountSync } from '@/hooks/use-offer-count-sync'

export function RootLayout() {
  useOfferCountSync()
  return (
    <div className="min-h-screen bg-background text-text-primary">
      <Sidebar />
      <BottomTabBar />

      {/* Content area: offset by sidebar on desktop, padded at bottom on mobile */}
      <main className="pb-16 md:pl-[72px] md:pb-0">
        <div className="mx-auto max-w-5xl px-4 py-8">
          <Outlet />
        </div>
      </main>
      <Toaster
        theme="dark"
        position="bottom-right"
        toastOptions={{
          style: {
            background: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
            color: 'var(--color-text-primary)',
          },
        }}
      />
    </div>
  )
}
