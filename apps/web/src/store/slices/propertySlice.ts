import { createSlice, PayloadAction } from '@reduxjs/toolkit'

export type PricingModel = 'STATIC' | 'DYNAMIC'
export type PropertyType = 'HOTEL' | 'RESORT' | 'HOSTEL' | 'SERVICE_APARTMENT' | 'VACATION_RENTAL'

export interface Property {
  id: string
  name: string
  code: string
  propertyType: PropertyType
  pricingModel: PricingModel
  country: string
  city: string
  currency: string
  timezone: string
  starRating: number
  totalRooms: number
  logo?: string
}

interface PropertyState {
  currentProperty: Property | null
  properties: Property[]
}

const initialState: PropertyState = {
  currentProperty: {
    id: 'prop_001',
    name: 'The Grand Palace Hotel',
    code: 'GPH',
    propertyType: 'HOTEL',
    pricingModel: 'STATIC',  // India — Static pricing
    country: 'India',
    city: 'Mumbai',
    currency: 'INR',
    timezone: 'Asia/Kolkata',
    starRating: 5,
    totalRooms: 120,
  },
  properties: [
    {
      id: 'prop_001',
      name: 'The Grand Palace Hotel',
      code: 'GPH',
      propertyType: 'HOTEL',
      pricingModel: 'STATIC',
      country: 'India',
      city: 'Mumbai',
      currency: 'INR',
      timezone: 'Asia/Kolkata',
      starRating: 5,
      totalRooms: 120,
    },
    {
      id: 'prop_002',
      name: 'HashPI Resort & Spa',
      code: 'HRS',
      propertyType: 'RESORT',
      pricingModel: 'STATIC',
      country: 'India',
      city: 'Goa',
      currency: 'INR',
      timezone: 'Asia/Kolkata',
      starRating: 4,
      totalRooms: 80,
    },
    {
      id: 'prop_003',
      name: 'Manhattan Suites NYC',
      code: 'MSN',
      propertyType: 'HOTEL',
      pricingModel: 'DYNAMIC',  // USA — Dynamic pricing
      country: 'USA',
      city: 'New York',
      currency: 'USD',
      timezone: 'America/New_York',
      starRating: 4,
      totalRooms: 200,
    },
    {
      id: 'prop_004',
      name: 'Toronto Business Inn',
      code: 'TBI',
      propertyType: 'SERVICE_APARTMENT',
      pricingModel: 'DYNAMIC',  // Canada — Dynamic pricing
      country: 'Canada',
      city: 'Toronto',
      currency: 'CAD',
      timezone: 'America/Toronto',
      starRating: 3,
      totalRooms: 60,
    },
  ],
}

const propertySlice = createSlice({
  name: 'property',
  initialState,
  reducers: {
    setCurrentProperty: (state, action: PayloadAction<Property>) => {
      state.currentProperty = action.payload
    },
    switchProperty: (state, action: PayloadAction<string>) => {
      const prop = state.properties.find(p => p.id === action.payload)
      if (prop) state.currentProperty = prop
    },
    updateProperty: (state, action: PayloadAction<Partial<Property>>) => {
      if (state.currentProperty) {
        state.currentProperty = { ...state.currentProperty, ...action.payload }
      }
    },
  },
})

export const { setCurrentProperty, switchProperty, updateProperty } = propertySlice.actions
export default propertySlice.reducer
