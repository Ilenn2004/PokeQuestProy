import axios from 'axios'
import { store } from '@/app/store'
import { clearCredentials } from '@/features/auth/authSlice'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:8000/api',
  withCredentials: true,
})

// Request: inyecta token y tenant_id en cada request
api.interceptors.request.use((config) => {
  const token    = localStorage.getItem('token')
  const tenantId = localStorage.getItem('tenant_id')

  if (token) {
    config.headers['Authorization'] = `Bearer ${token}`
  }
  if (tenantId) {
    config.headers['X-Tenant-ID'] = tenantId
  }

  return config
})

// Response: si el token expiró, limpiamos la sesión
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      store.dispatch(clearCredentials())
    }
    return Promise.reject(error)
  }
)