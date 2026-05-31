import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import Layout from './components/layout/Layout'
import LoginPage from './pages/LoginPage'
import DashboardPage from './pages/DashboardPage'
import ReservationsPage from './pages/ReservationsPage'
import RoomRackPage from './pages/RoomRackPage'
import GuestsPage from './pages/GuestsPage'
import HousekeepingPage from './pages/HousekeepingPage'
import BillingPage from './pages/BillingPage'
import RatePlansPage from './pages/RatePlansPage'
import ReportsPage from './pages/ReportsPage'
import ChannelManagerPage from './pages/ChannelManagerPage'
import POSPage from './pages/POSPage'
import InventoryPage from './pages/InventoryPage'
import HRPage from './pages/HRPage'
import SettingsPage from './pages/SettingsPage'
import { useSelector } from 'react-redux'
import { RootState } from './store'

function App() {
  const isAuthenticated = useSelector((s: RootState) => s.auth.isAuthenticated)

  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          style: { background: '#161b22', color: '#e2e8f0', border: '1px solid #30363d' },
          duration: 4000,
        }}
      />
      <Routes>
        <Route path="/login" element={!isAuthenticated ? <LoginPage /> : <Navigate to="/" replace />} />
        <Route
          path="/*"
          element={
            isAuthenticated ? (
              <Layout>
                <Routes>
                  <Route path="/" element={<DashboardPage />} />
                  <Route path="/reservations" element={<ReservationsPage />} />
                  <Route path="/room-rack" element={<RoomRackPage />} />
                  <Route path="/guests" element={<GuestsPage />} />
                  <Route path="/housekeeping" element={<HousekeepingPage />} />
                  <Route path="/billing" element={<BillingPage />} />
                  <Route path="/rate-plans" element={<RatePlansPage />} />
                  <Route path="/reports" element={<ReportsPage />} />
                  <Route path="/channel-manager" element={<ChannelManagerPage />} />
                  <Route path="/pos" element={<POSPage />} />
                  <Route path="/inventory" element={<InventoryPage />} />
                  <Route path="/hr" element={<HRPage />} />
                  <Route path="/settings" element={<SettingsPage />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </Layout>
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
      </Routes>
    </BrowserRouter>
  )
}

export default App
