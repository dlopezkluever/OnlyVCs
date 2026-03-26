import { createBrowserRouter } from 'react-router'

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
  {
    element: <RootLayout />,
    children: [
      // Public routes
      { path: '/', element: <LandingPage /> },
      { path: '/login', element: <LoginPage /> },
      { path: '/signup', element: <SignupPage /> },

      // Protected routes
      {
        element: <AuthGuard />,
        children: [
          // Pre-onboarding routes (outside OnboardingGuard)
          { path: '/role-select', element: <RoleSelectPage /> },
          { path: '/onboarding', element: <OnboardingPage /> },

          // Post-onboarding routes (require completed onboarding)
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

      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
