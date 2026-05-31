import { createSlice, PayloadAction } from '@reduxjs/toolkit'

export interface Guest {
  id: string
  salutation: string
  firstName: string
  lastName: string
  email: string
  phone: string
  nationality: string
  guestType: 'REGULAR' | 'VIP' | 'CORPORATE' | 'TRAVEL_AGENT' | 'BLACKLISTED'
  company?: string
  loyaltyPoints: number
  totalStays: number
  totalRevenue: number
  lastStayDate?: string
  preferences?: string
  createdAt: string
  passportNumber?: string
  passportExpiry?: string
  dateOfBirth?: string
  address?: string
  city?: string
  country?: string
}

interface GuestState {
  guests: Guest[]
  selectedGuest: Guest | null
  loading: boolean
}

const demoGuests: Guest[] = [
  { id: 'gst_001', salutation: 'Mr', firstName: 'Arjun', lastName: 'Sharma', email: 'arjun@email.com', phone: '+91 98765 43210', nationality: 'Indian', guestType: 'VIP', loyaltyPoints: 4500, totalStays: 12, totalRevenue: 285000, lastStayDate: new Date().toISOString().split('T')[0], preferences: 'Non-smoking, High floor, Sea view', createdAt: '2024-01-15', passportNumber: 'P1234567', dateOfBirth: '1985-06-15', city: 'Mumbai', country: 'India' },
  { id: 'gst_002', salutation: 'Ms', firstName: 'Priya', lastName: 'Mehta', email: 'priya@corp.com', phone: '+91 87654 32109', nationality: 'Indian', guestType: 'CORPORATE', company: 'TCS Ltd', loyaltyPoints: 2100, totalStays: 8, totalRevenue: 128000, lastStayDate: new Date().toISOString().split('T')[0], preferences: 'Queen bed, Work desk', createdAt: '2024-03-20', city: 'Pune', country: 'India' },
  { id: 'gst_003', salutation: 'Mr', firstName: 'James', lastName: 'Wilson', email: 'james@email.com', phone: '+44 7700 900123', nationality: 'British', guestType: 'VIP', loyaltyPoints: 8900, totalStays: 24, totalRevenue: 756000, lastStayDate: new Date(Date.now()+86400000).toISOString().split('T')[0], preferences: 'King bed, Bathtub, Welcome fruit basket', createdAt: '2023-09-10', passportNumber: 'GBP987654', dateOfBirth: '1978-11-22', city: 'London', country: 'UK' },
  { id: 'gst_004', salutation: 'Ms', firstName: 'Deepika', lastName: 'Nair', email: 'deepika@travel.com', phone: '+91 76543 21098', nationality: 'Indian', guestType: 'TRAVEL_AGENT', company: 'Holiday India Tours', loyaltyPoints: 1200, totalStays: 4, totalRevenue: 54000, createdAt: '2025-01-08', city: 'Kochi', country: 'India' },
  { id: 'gst_005', salutation: 'Mr', firstName: 'Michael', lastName: 'Chen', email: 'mchen@us.com', phone: '+1 555 0100', nationality: 'American', guestType: 'VIP', loyaltyPoints: 12000, totalStays: 35, totalRevenue: 1250000, lastStayDate: new Date().toISOString().split('T')[0], preferences: 'Villa Suite, Private pool, Vegetarian meals', createdAt: '2022-06-01', passportNumber: 'US5678901', city: 'San Francisco', country: 'USA' },
  { id: 'gst_006', salutation: 'Mrs', firstName: 'Sunita', lastName: 'Patel', email: 'sunita@company.com', phone: '+91 54321 09876', nationality: 'Indian', guestType: 'REGULAR', loyaltyPoints: 450, totalStays: 2, totalRevenue: 18000, createdAt: '2026-01-20', city: 'Ahmedabad', country: 'India' },
  { id: 'gst_007', salutation: 'Mr', firstName: 'Rohan', lastName: 'Gupta', email: 'rohan@startup.com', phone: '+91 65432 10987', nationality: 'Indian', guestType: 'REGULAR', loyaltyPoints: 620, totalStays: 3, totalRevenue: 23400, lastStayDate: new Date().toISOString().split('T')[0], createdAt: '2025-08-15', city: 'Bangalore', country: 'India' },
]

const initialState: GuestState = {
  guests: demoGuests,
  selectedGuest: null,
  loading: false,
}

const guestSlice = createSlice({
  name: 'guest',
  initialState,
  reducers: {
    setGuests: (state, action: PayloadAction<Guest[]>) => { state.guests = action.payload },
    addGuest: (state, action: PayloadAction<Guest>) => { state.guests.unshift(action.payload) },
    updateGuest: (state, action: PayloadAction<Partial<Guest> & { id: string }>) => {
      const idx = state.guests.findIndex(g => g.id === action.payload.id)
      if (idx !== -1) state.guests[idx] = { ...state.guests[idx], ...action.payload }
    },
    setSelectedGuest: (state, action: PayloadAction<Guest | null>) => { state.selectedGuest = action.payload },
  },
})

export const { setGuests, addGuest, updateGuest, setSelectedGuest } = guestSlice.actions
export default guestSlice.reducer
