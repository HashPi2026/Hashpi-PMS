import { createSlice, PayloadAction } from '@reduxjs/toolkit'

interface UIState {
  sidebarCollapsed: boolean
  activeModal: string | null
  notifications: Notification[]
}

interface Notification {
  id: string
  type: 'info' | 'success' | 'warning' | 'error'
  title: string
  message: string
  read: boolean
  createdAt: string
}

const initialState: UIState = {
  sidebarCollapsed: false,
  activeModal: null,
  notifications: [
    { id: 'n1', type: 'info', title: 'New Reservation', message: 'James Wilson booked Presidential Suite for tomorrow', read: false, createdAt: new Date().toISOString() },
    { id: 'n2', type: 'warning', title: 'No Show Alert', message: 'Sunita Patel did not check in (Room 303)', read: false, createdAt: new Date().toISOString() },
    { id: 'n3', type: 'success', title: 'Check-out Complete', message: 'Room 108 checked out & folio settled', read: true, createdAt: new Date(Date.now() - 3600000).toISOString() },
    { id: 'n4', type: 'info', title: 'Housekeeping', message: '5 rooms pending inspection on Floor 2', read: false, createdAt: new Date(Date.now() - 1800000).toISOString() },
  ],
}

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    toggleSidebar: (state) => { state.sidebarCollapsed = !state.sidebarCollapsed },
    setSidebarCollapsed: (state, action: PayloadAction<boolean>) => { state.sidebarCollapsed = action.payload },
    setActiveModal: (state, action: PayloadAction<string | null>) => { state.activeModal = action.payload },
    markNotificationRead: (state, action: PayloadAction<string>) => {
      const n = state.notifications.find(n => n.id === action.payload)
      if (n) n.read = true
    },
    markAllRead: (state) => { state.notifications.forEach(n => n.read = true) },
  },
})

export const { toggleSidebar, setSidebarCollapsed, setActiveModal, markNotificationRead, markAllRead } = uiSlice.actions
export default uiSlice.reducer
