import { createSlice, PayloadAction } from '@reduxjs/toolkit'

export interface User {
  id: string
  name: string
  email: string
  role: string
  propertyId: string
  avatar?: string
}

interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  loading: boolean
}

const initialState: AuthState = {
  user: null,
  token: localStorage.getItem('pms_token'),
  isAuthenticated: !!localStorage.getItem('pms_token'),
  loading: false,
}

// Demo user for development
if (!localStorage.getItem('pms_token')) {
  const demoToken = 'demo_token_hashpi_pms'
  const demoUser: User = {
    id: 'usr_001',
    name: 'Rajesh Kumar',
    email: 'rajesh@hashpi.com',
    role: 'GENERAL_MANAGER',
    propertyId: 'prop_001',
    avatar: '',
  }
  localStorage.setItem('pms_token', demoToken)
  localStorage.setItem('pms_user', JSON.stringify(demoUser))
  initialState.token = demoToken
  initialState.isAuthenticated = true
  initialState.user = demoUser
}

const storedUser = localStorage.getItem('pms_user')
if (storedUser && !initialState.user) {
  initialState.user = JSON.parse(storedUser)
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<User>) => {
      state.user = action.payload
      state.isAuthenticated = true
      localStorage.setItem('pms_user', JSON.stringify(action.payload))
    },
    setToken: (state, action: PayloadAction<string>) => {
      state.token = action.payload
      localStorage.setItem('pms_token', action.payload)
    },
    logout: (state) => {
      state.user = null
      state.token = null
      state.isAuthenticated = false
      localStorage.removeItem('pms_token')
      localStorage.removeItem('pms_user')
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload
    },
  },
})

export const { setUser, setToken, logout, setLoading } = authSlice.actions
export default authSlice.reducer
