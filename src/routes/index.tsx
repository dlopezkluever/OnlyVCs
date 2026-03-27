import { createBrowserRouter } from 'react-router'

import { PublicLayout } from '@/components/layout/public-layout'
import { RootLayout } from '@/components/layout/root-layout'
import { AuthGuard } from '@/components/auth/auth-guard'
import { OnboardingGuard } from '@/components/auth/onboarding-guard'
import { LandingPage } from '@/routes/landing'
import { LoginPage } from '@/routes/login'
import { SignupPage } from '@/routes/signup'
import { RoleSelectPage } from '@/routes/role-select'
import { OnboardingPage } from '@/routes/onboarding'
import { DashboardPage } from '@/routes/dashboard'
import { ProfilePage } from '@/routes/profile'
import { OffersPage } from '@/routes/offers'
import { ExplorePage } from '@/routes/explore'
import { NotFoundPage } from '@/routes/not-found'

export const router = createBrowserRouter([
  // Public routes — minimal header layout
  {
    element: <PublicLayout />,
    children: [
      { path: '/', element: <LandingPage /> },
      { path: '/login', element: <LoginPage /> },
      { path: '/signup', element: <SignupPage /> },
    ],
  },

  // Protected routes — sidebar/tab-bar layout
  {
    element: <AuthGuard />,
    children: [
      // Pre-onboarding routes (no sidebar — minimal layout)
      {
        element: <PublicLayout />,
        children: [
          { path: '/role-select', element: <RoleSelectPage /> },
          { path: '/onboarding', element: <OnboardingPage /> },
        ],
      },

      // Post-onboarding routes (sidebar + tab bar)
      {
        element: <RootLayout />,
        children: [
          {
            element: <OnboardingGuard />,
            children: [
              { path: '/dashboard', element: <DashboardPage /> },
              { path: '/profile', element: <ProfilePage /> },
              { path: '/profile/:id', element: <ProfilePage /> },
              { path: '/offers', element: <OffersPage /> },
              { path: '/explore', element: <ExplorePage /> },
            ],
          },
        ],
      },
    ],
  },

  { path: '*', element: <NotFoundPage /> },
])
