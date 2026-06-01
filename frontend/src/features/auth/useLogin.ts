// src/features/auth/useLogin.ts

import { useState } from 'react'
import { useDispatch } from 'react-redux'
import { api } from '@/lib/api'
import { setCredentials } from './authSlice'

export function useLogin() {
  const dispatch  = useDispatch()
  const [error,   setError]   = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function login(email: string, password: string) {
    setLoading(true)
    setError(null)
    try {
      const { data } = await api.post('/auth/login/', { email, password })
      dispatch(setCredentials({
        user:    data.user,
        access:  data.access,
        refresh: data.refresh,
      }))
      // ← navigate ya no va aquí
    } catch (err: any) {
      const msg = err.response?.data?.non_field_errors?.[0]
               ?? err.response?.data?.detail
               ?? 'Error al iniciar sesión.'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  return { login, error, loading }
}