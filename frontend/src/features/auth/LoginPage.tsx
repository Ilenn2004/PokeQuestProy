// src/features/auth/LoginPage.tsx

import { useState, useEffect } from 'react'
import { useNavigate }   from 'react-router-dom'
import { useSelector }   from 'react-redux'
import { useLogin }      from './useLogin'
import type { RootState } from '@/app/store'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

export function LoginPage() {
  const [email,    setEmail]    = useState('')
  const [password, setPassword] = useState('')
  const { login, error, loading } = useLogin()

  const navigate        = useNavigate()
  const isAuthenticated = useSelector((s: RootState) => s.auth.isAuthenticated)

  // Cuando Redux confirma la sesión, navegamos
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/board', { replace: true })
    }
  }, [isAuthenticated, navigate])

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle className="text-2xl text-center">⚔️ PokeQuest Board</CardTitle>
          <p className="text-center text-slate-500 text-sm">Inicia sesión en tu equipo</p>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-3 py-2 rounded">
              {error}
            </div>
          )}
          <div className="space-y-1">
            <label className="text-sm font-medium text-slate-700">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-slate-200 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
              placeholder="user@mail.com"
            />
          </div>
          <div className="space-y-1">
            <label className="text-sm font-medium text-slate-700">Contraseña</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-slate-200 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
              placeholder="••••••••"
            />
          </div>
          <Button
            className="w-full"
            onClick={() => login(email, password)}
            disabled={loading}
          >
            {loading ? 'Iniciando sesión...' : 'Iniciar sesión'}
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}