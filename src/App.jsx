import { Route, Routes } from 'react-router-dom'
import Layout from '@/components/Layout'
import {
  RedirectIfSignedIn,
  RequireLead,
  RequireSession,
  RequireTeam,
} from '@/features/auth/RouteGuards'
import CatchupPage from '@/pages/CatchupPage'
import ChatPage from '@/pages/ChatPage'
import DashboardPage from '@/pages/DashboardPage'
import DecisionsPage from '@/pages/DecisionsPage'
import FeedPage from '@/pages/FeedPage'
import LoginPage from '@/pages/LoginPage'
import NotFoundPage from '@/pages/NotFoundPage'
import OnboardingPage from '@/pages/OnboardingPage'
import TodayPage from '@/pages/TodayPage'

export default function App() {
  return (
    <Routes>
      <Route element={<RedirectIfSignedIn />}>
        <Route path="/login" element={<LoginPage />} />
      </Route>
      <Route element={<RequireSession />}>
        <Route path="/onboarding" element={<OnboardingPage />} />
      </Route>
      <Route element={<RequireTeam />}>
        <Route element={<Layout />}>
          <Route index element={<TodayPage />} />
          <Route path="feed" element={<FeedPage />} />
          <Route path="chat" element={<ChatPage />} />
          <Route path="catchup" element={<CatchupPage />} />
          <Route path="decisions" element={<DecisionsPage />} />
          <Route element={<RequireLead />}>
            <Route path="dashboard" element={<DashboardPage />} />
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Route>
    </Routes>
  )
}
