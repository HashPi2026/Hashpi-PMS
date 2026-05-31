import { createSlice, PayloadAction } from '@reduxjs/toolkit'

export type RoomStatus = 'VACANT' | 'OCCUPIED' | 'DIRTY' | 'CLEAN' | 'INSPECTED' | 'OUT_OF_ORDER' | 'MAINTENANCE'

export interface Room {
  id: string
  roomNumber: string
  floor: number
  roomType: string
  roomTypeCode: string
  status: RoomStatus
  isSmokingRoom: boolean
  guestName?: string
  reservationId?: string
  checkIn?: string
  checkOut?: string
  hkAssignedTo?: string
  lastCleaned?: string
  basePrice: number
  maxOccupancy: number
  amenities: string[]
  view?: string
  notes?: string
}

interface RoomState {
  rooms: Room[]
  selectedRoom: Room | null
  filters: { floor: string; status: string; type: string }
}

const demoRooms: Room[] = [
  // Floor 1
  { id: 'rm_101', roomNumber: '101', floor: 1, roomType: 'Standard Room', roomTypeCode: 'STD', status: 'VACANT', isSmokingRoom: false, basePrice: 3500, maxOccupancy: 2, amenities: ['WiFi', 'TV', 'AC'], view: 'Garden' },
  { id: 'rm_102', roomNumber: '102', floor: 1, roomType: 'Standard Room', roomTypeCode: 'STD', status: 'DIRTY', isSmokingRoom: false, basePrice: 3500, maxOccupancy: 2, amenities: ['WiFi', 'TV', 'AC'], view: 'Pool', hkAssignedTo: 'Meera' },
  { id: 'rm_103', roomNumber: '103', floor: 1, roomType: 'Standard Room', roomTypeCode: 'STD', status: 'OCCUPIED', isSmokingRoom: false, guestName: 'Vijay Sharma', reservationId: 'res_010', checkIn: new Date().toISOString().split('T')[0], checkOut: new Date(Date.now()+2*86400000).toISOString().split('T')[0], basePrice: 3500, maxOccupancy: 2, amenities: ['WiFi', 'TV', 'AC'], view: 'Garden' },
  { id: 'rm_104', roomNumber: '104', floor: 1, roomType: 'Standard Room', roomTypeCode: 'STD', status: 'CLEAN', isSmokingRoom: false, basePrice: 3500, maxOccupancy: 2, amenities: ['WiFi', 'TV', 'AC'], view: 'Garden' },
  { id: 'rm_105', roomNumber: '105', floor: 1, roomType: 'Deluxe Room', roomTypeCode: 'DLX', status: 'MAINTENANCE', isSmokingRoom: false, basePrice: 5500, maxOccupancy: 3, amenities: ['WiFi', 'TV', 'AC', 'Minibar'], view: 'Pool', notes: 'AC repair in progress' },
  { id: 'rm_106', roomNumber: '106', floor: 1, roomType: 'Deluxe Room', roomTypeCode: 'DLX', status: 'OCCUPIED', isSmokingRoom: false, guestName: 'Priya Mehta', reservationId: 'res_002', checkIn: new Date().toISOString().split('T')[0], checkOut: new Date(Date.now()+86400000).toISOString().split('T')[0], basePrice: 5500, maxOccupancy: 3, amenities: ['WiFi', 'TV', 'AC', 'Minibar'], view: 'Sea' },
  // Floor 2
  { id: 'rm_201', roomNumber: '201', floor: 2, roomType: 'Deluxe Room', roomTypeCode: 'DLX', status: 'VACANT', isSmokingRoom: false, basePrice: 6000, maxOccupancy: 3, amenities: ['WiFi', 'TV', 'AC', 'Minibar', 'Bathtub'], view: 'Sea' },
  { id: 'rm_202', roomNumber: '202', floor: 2, roomType: 'Deluxe Room', roomTypeCode: 'DLX', status: 'INSPECTED', isSmokingRoom: false, basePrice: 6000, maxOccupancy: 3, amenities: ['WiFi', 'TV', 'AC', 'Minibar', 'Bathtub'], view: 'Garden' },
  { id: 'rm_203', roomNumber: '203', floor: 2, roomType: 'Executive Room', roomTypeCode: 'EXC', status: 'OCCUPIED', isSmokingRoom: false, guestName: 'Rahul Singh', reservationId: 'res_011', checkIn: new Date().toISOString().split('T')[0], checkOut: new Date(Date.now()+3*86400000).toISOString().split('T')[0], basePrice: 8000, maxOccupancy: 2, amenities: ['WiFi', 'TV', 'AC', 'Minibar', 'Lounge Access'], view: 'Sea' },
  { id: 'rm_204', roomNumber: '204', floor: 2, roomType: 'Executive Room', roomTypeCode: 'EXC', status: 'VACANT', isSmokingRoom: false, basePrice: 8000, maxOccupancy: 2, amenities: ['WiFi', 'TV', 'AC', 'Minibar', 'Lounge Access'], view: 'Pool' },
  { id: 'rm_205', roomNumber: '205', floor: 2, roomType: 'Executive Room', roomTypeCode: 'EXC', status: 'OCCUPIED', isSmokingRoom: false, guestName: 'Priya Mehta', reservationId: 'res_002', checkIn: new Date().toISOString().split('T')[0], checkOut: new Date(Date.now()+86400000).toISOString().split('T')[0], basePrice: 8000, maxOccupancy: 2, amenities: ['WiFi', 'TV', 'AC', 'Minibar', 'Lounge Access'], view: 'Sea' },
  { id: 'rm_206', roomNumber: '206', floor: 2, roomType: 'Executive Room', roomTypeCode: 'EXC', status: 'DIRTY', isSmokingRoom: false, basePrice: 8000, maxOccupancy: 2, amenities: ['WiFi', 'TV', 'AC', 'Minibar', 'Lounge Access'], view: 'Garden', hkAssignedTo: 'Lakshmi' },
  // Floor 3
  { id: 'rm_301', roomNumber: '301', floor: 3, roomType: 'Deluxe Suite', roomTypeCode: 'SUI', status: 'OCCUPIED', isSmokingRoom: false, guestName: 'Arjun Sharma', reservationId: 'res_001', checkIn: new Date().toISOString().split('T')[0], checkOut: new Date(Date.now()+3*86400000).toISOString().split('T')[0], basePrice: 12000, maxOccupancy: 4, amenities: ['WiFi', 'TV', 'AC', 'Minibar', 'Kitchenette', 'Lounge Access'], view: 'Sea' },
  { id: 'rm_302', roomNumber: '302', floor: 3, roomType: 'Deluxe Suite', roomTypeCode: 'SUI', status: 'VACANT', isSmokingRoom: false, basePrice: 12000, maxOccupancy: 4, amenities: ['WiFi', 'TV', 'AC', 'Minibar', 'Kitchenette', 'Lounge Access'], view: 'Sea' },
  { id: 'rm_303', roomNumber: '303', floor: 3, roomType: 'Deluxe Suite', roomTypeCode: 'SUI', status: 'OUT_OF_ORDER', isSmokingRoom: false, basePrice: 12000, maxOccupancy: 4, amenities: ['WiFi', 'TV', 'AC', 'Minibar', 'Kitchenette'], view: 'Pool', notes: 'Renovation until June 5' },
  // Floor 4
  { id: 'rm_401', roomNumber: '401', floor: 4, roomType: 'Presidential Suite', roomTypeCode: 'PRS', status: 'VACANT', isSmokingRoom: false, basePrice: 25000, maxOccupancy: 6, amenities: ['WiFi', 'Smart TV', 'AC', 'Minibar', 'Private Pool', 'Butler'], view: 'Sea' },
  // Floor 5
  { id: 'rm_501', roomNumber: '501', floor: 5, roomType: 'Villa Suite', roomTypeCode: 'VLR', status: 'OCCUPIED', isSmokingRoom: false, guestName: 'Michael Chen', reservationId: 'res_007', checkIn: new Date().toISOString().split('T')[0], checkOut: new Date(Date.now()+2*86400000).toISOString().split('T')[0], basePrice: 30000, maxOccupancy: 8, amenities: ['WiFi', 'Smart TV', 'AC', 'Full Kitchen', 'Private Pool', 'Butler', 'Jacuzzi'], view: 'Sea' },
  { id: 'rm_502', roomNumber: '502', floor: 5, roomType: 'Villa Suite', roomTypeCode: 'VLR', status: 'VACANT', isSmokingRoom: false, basePrice: 30000, maxOccupancy: 8, amenities: ['WiFi', 'Smart TV', 'AC', 'Full Kitchen', 'Private Pool', 'Butler', 'Jacuzzi'], view: 'Sea' },
]

const initialState: RoomState = {
  rooms: demoRooms,
  selectedRoom: null,
  filters: { floor: 'ALL', status: 'ALL', type: 'ALL' },
}

const roomSlice = createSlice({
  name: 'room',
  initialState,
  reducers: {
    updateRoomStatus: (state, action: PayloadAction<{ roomId: string; status: RoomStatus }>) => {
      const room = state.rooms.find(r => r.id === action.payload.roomId)
      if (room) room.status = action.payload.status
    },
    assignGuest: (state, action: PayloadAction<{ roomId: string; guestName: string; reservationId: string; checkIn: string; checkOut: string }>) => {
      const room = state.rooms.find(r => r.id === action.payload.roomId)
      if (room) {
        room.status = 'OCCUPIED'
        room.guestName = action.payload.guestName
        room.reservationId = action.payload.reservationId
        room.checkIn = action.payload.checkIn
        room.checkOut = action.payload.checkOut
      }
    },
    clearGuest: (state, action: PayloadAction<string>) => {
      const room = state.rooms.find(r => r.id === action.payload)
      if (room) {
        room.status = 'DIRTY'
        room.guestName = undefined
        room.reservationId = undefined
        room.checkIn = undefined
        room.checkOut = undefined
      }
    },
    setSelectedRoom: (state, action: PayloadAction<Room | null>) => {
      state.selectedRoom = action.payload
    },
    setFilters: (state, action: PayloadAction<Partial<RoomState['filters']>>) => {
      state.filters = { ...state.filters, ...action.payload }
    },
  },
})

export const { updateRoomStatus, assignGuest, clearGuest, setSelectedRoom, setFilters } = roomSlice.actions
export default roomSlice.reducer
