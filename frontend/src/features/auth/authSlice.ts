import { createSlice, PayloadAction } from '@reduxjs/toolkit'

interface UserProfile {
  id:          number
  email:       string
  first_name:  string
  last_name:   string
  role:        string
  role_display: string
  tenant_id:   number
  tenant_name: string
  tenant_slug: string
}

interface AuthState {
  user:      UserProfile | null
  token:     string | null
  tenant_id: number | null
  isAuthenticated: boolean
}

const initialState: AuthState = {
  // Rehidratamos desde localStorage para persistir sesión al recargar
  user:      JSON.parse(localStorage.getItem('user')      ?? 'null'),
  token:     localStorage.getItem('token'),
  tenant_id: Number(localStorage.getItem('tenant_id')) || null,
  isAuthenticated: !!localStorage.getItem('token'),
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials(state, action: PayloadAction<{
      user:    UserProfile
      access:  string
      refresh: string
    }>) {
      const { user, access, refresh } = action.payload

      state.user            = user
      state.token           = access
      state.tenant_id       = user.tenant_id
      state.isAuthenticated = true

      // Persistimos en localStorage
      localStorage.setItem('token',     access)
      localStorage.setItem('refresh',   refresh)
      localStorage.setItem('tenant_id', String(user.tenant_id))
      localStorage.setItem('user',      JSON.stringify(user))
    },

    clearCredentials(state) {
      state.user            = null
      state.token           = null
      state.tenant_id       = null
      state.isAuthenticated = false

      localStorage.removeItem('token')
      localStorage.removeItem('refresh')
      localStorage.removeItem('tenant_id')
      localStorage.removeItem('user')
    },
  },
})

export const { setCredentials, clearCredentials } = authSlice.actions
export default authSlice.reducer