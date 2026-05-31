import { createSlice, PayloadAction } from '@reduxjs/toolkit'

export type ReservationStatus = 'CONFIRMED' | 'TENTATIVE' | 'CHECKED_IN' | 'CHECKED_OUT' | 'CANCELLED' | 'NO_SHOW' | 'WAITLISTED'
export type BookingSource = 'WALK_IN' | 'DIRECT' | 'OTA_BOOKING_COM' | 'OTA_EXPEDIA' | 'OTA_AGODA' | 'OTA_AIRBNB' | 'CORPORATE' | 'TRAVEL_AGENT' | 'WEBSITE'

export interface Reservation {
  id: string
  reservationNumber: string
  guestName: string
  guestEmail: string
  guestPhone: string
  roomNumber?: string
  roomType: string
  checkInDate: string
  checkOutDate: string
  nights: number
  adults: number
  children: number
  status: ReservationStatus
  source: BookingSource
  ratePlan: string
  ratePerNight: number
  totalAmount: number
  paidAmount: number
  balance: number
  specialRequests?: string
  isVIP: boolean
  createdAt: string
  nationality?: string
}

interface ReservationState {
  reservations: Reservation[]
  selectedReservation: Reservation | null
  filters: {
    status: string
    dateFrom: string
    dateTo: string
    search: string
  }
  loading: boolean
}

const today = new Date().toISOString().split('T')[0]
const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0]
const twoDays = new Date(Date.now() + 2*86400000).toISOString().split('T')[0]
const threeDays = new Date(Date.now() + 3*86400000).toISOString().split('T')[0]
const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0]

const demoReservations: Reservation[] = [
  {
    id: 'res_001', reservationNumber: 'GPH-2026-00123', guestName: 'Arjun Sharma',
    guestEmail: 'arjun@email.com', guestPhone: '+91 98765 43210', roomNumber: '301',
    roomType: 'Deluxe Suite', checkInDate: today, checkOutDate: threeDays,
    nights: 3, adults: 2, children: 0, status: 'CHECKED_IN', source: 'DIRECT',
    ratePlan: 'CP (Bed & Breakfast)', ratePerNight: 8500, totalAmount: 25500,
    paidAmount: 25500, balance: 0, isVIP: true, createdAt: yesterday, nationality: 'Indian',
  },
  {
    id: 'res_002', reservationNumber: 'GPH-2026-00124', guestName: 'Priya Mehta',
    guestEmail: 'priya@corp.com', guestPhone: '+91 87654 32109', roomNumber: '205',
    roomType: 'Executive Room', checkInDate: today, checkOutDate: tomorrow,
    nights: 1, adults: 1, children: 0, status: 'CONFIRMED', source: 'CORPORATE',
    ratePlan: 'EP (Room Only)', ratePerNight: 5500, totalAmount: 5500,
    paidAmount: 2000, balance: 3500, isVIP: false, createdAt: yesterday, nationality: 'Indian',
  },
  {
    id: 'res_003', reservationNumber: 'GPH-2026-00125', guestName: 'James Wilson',
    guestEmail: 'james@email.com', guestPhone: '+44 7700 900123', roomNumber: '401',
    roomType: 'Presidential Suite', checkInDate: tomorrow, checkOutDate: twoDays,
    nights: 1, adults: 2, children: 1, status: 'CONFIRMED', source: 'OTA_BOOKING_COM',
    ratePlan: 'MAP (Half Board)', ratePerNight: 18000, totalAmount: 18000,
    paidAmount: 18000, balance: 0, isVIP: true, createdAt: yesterday, nationality: 'British',
  },
  {
    id: 'res_004', reservationNumber: 'GPH-2026-00126', guestName: 'Deepika Nair',
    guestEmail: 'deepika@travel.com', guestPhone: '+91 76543 21098',
    roomType: 'Standard Room', checkInDate: tomorrow, checkOutDate: threeDays,
    nights: 2, adults: 2, children: 2, status: 'TENTATIVE', source: 'TRAVEL_AGENT',
    ratePlan: 'AP (Full Board)', ratePerNight: 4500, totalAmount: 9000,
    paidAmount: 4500, balance: 4500, isVIP: false, createdAt: today, nationality: 'Indian',
  },
  {
    id: 'res_005', reservationNumber: 'GPH-2026-00127', guestName: 'Rohan Gupta',
    guestEmail: 'rohan@startup.com', guestPhone: '+91 65432 10987', roomNumber: '108',
    roomType: 'Deluxe Room', checkInDate: yesterday, checkOutDate: today,
    nights: 1, adults: 1, children: 0, status: 'CHECKED_OUT', source: 'WEBSITE',
    ratePlan: 'EP (Room Only)', ratePerNight: 6200, totalAmount: 6200,
    paidAmount: 6200, balance: 0, isVIP: false, createdAt: yesterday, nationality: 'Indian',
  },
  {
    id: 'res_006', reservationNumber: 'GPH-2026-00128', guestName: 'Sunita Patel',
    guestEmail: 'sunita@company.com', guestPhone: '+91 54321 09876',
    roomType: 'Executive Suite', checkInDate: today, checkOutDate: twoDays,
    nights: 2, adults: 2, children: 0, status: 'NO_SHOW', source: 'OTA_AGODA',
    ratePlan: 'CP (Bed & Breakfast)', ratePerNight: 9000, totalAmount: 18000,
    paidAmount: 0, balance: 18000, isVIP: false, createdAt: yesterday, nationality: 'Indian',
  },
  {
    id: 'res_007', reservationNumber: 'GPH-2026-00129', guestName: 'Michael Chen',
    guestEmail: 'mchen@us.com', guestPhone: '+1 555 0100', roomNumber: '502',
    roomType: 'Villa Suite', checkInDate: today, checkOutDate: twoDays,
    nights: 2, adults: 2, children: 0, status: 'CHECKED_IN', source: 'DIRECT',
    ratePlan: 'AP (Full Board)', ratePerNight: 25000, totalAmount: 50000,
    paidAmount: 50000, balance: 0, isVIP: true, createdAt: yesterday, nationality: 'American',
  },
  {
    id: 'res_008', reservationNumber: 'GPH-2026-00130', guestName: 'Ananya Krishnan',
    guestEmail: 'ananya@edu.in', guestPhone: '+91 43210 98765',
    roomType: 'Standard Room', checkInDate: threeDays, checkOutDate: threeDays,
    nights: 2, adults: 1, children: 0, status: 'CONFIRMED', source: 'WEBSITE',
    ratePlan: 'EP (Room Only)', ratePerNight: 3500, totalAmount: 7000,
    paidAmount: 7000, balance: 0, isVIP: false, createdAt: today, nationality: 'Indian',
  },
]

const initialState: ReservationState = {
  reservations: demoReservations,
  selectedReservation: null,
  filters: { status: 'ALL', dateFrom: '', dateTo: '', search: '' },
  loading: false,
}

const reservationSlice = createSlice({
  name: 'reservation',
  initialState,
  reducers: {
    setReservations: (state, action: PayloadAction<Reservation[]>) => {
      state.reservations = action.payload
    },
    addReservation: (state, action: PayloadAction<Reservation>) => {
      state.reservations.unshift(action.payload)
    },
    updateReservation: (state, action: PayloadAction<Partial<Reservation> & { id: string }>) => {
      const idx = state.reservations.findIndex(r => r.id === action.payload.id)
      if (idx !== -1) state.reservations[idx] = { ...state.reservations[idx], ...action.payload }
    },
    setSelectedReservation: (state, action: PayloadAction<Reservation | null>) => {
      state.selectedReservation = action.payload
    },
    setFilters: (state, action: PayloadAction<Partial<ReservationState['filters']>>) => {
      state.filters = { ...state.filters, ...action.payload }
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload
    },
  },
})

export const { setReservations, addReservation, updateReservation, setSelectedReservation, setFilters, setLoading } = reservationSlice.actions
export default reservationSlice.reducer
