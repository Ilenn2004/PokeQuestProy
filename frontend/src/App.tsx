import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Provider } from 'react-redux'
import { QueryClientProvider } from '@tanstack/react-query'
import { store } from '@/app/store'
import { queryClient } from '@/app/query-client'
import { LoginPage } from '@/features/auth/LoginPage'
import { ProtectedRoute } from '@/routes/ProtectedRoute'

import { QuestBoard } from '@/features/quests/QuestBoard'
import { useDispatch, useSelector } from 'react-redux'
import { clearCredentials } from '@/features/auth/authSlice'
import type { RootState } from '@/app/store'
import { Button } from '@/components/ui/button'

import { useState }         from 'react'
import { Dashboard }        from '@/features/quests/Dashboard'


function BoardPage() {
  const dispatch = useDispatch()
  const user = useSelector((s: RootState) => s.auth.user)
  const [view, setView] = useState<'board' | 'dashboard'>('board')

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between">
        <div>
          <h1 className="font-bold text-slate-800">⚔️ PokeQuest Board</h1>
          <p className="text-xs text-slate-400">{user?.tenant_name} — {user?.role_display}</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setView('board')}
            className={`text-sm px-3 py-1 rounded transition-colors ${
              view === 'board'
                ? 'bg-slate-800 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Tablero
          </button>
          <button
            onClick={() => setView('dashboard')}
            className={`text-sm px-3 py-1 rounded transition-colors ${
              view === 'dashboard'
                ? 'bg-slate-800 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Dashboard
          </button>
          <Button variant="outline" className="text-sm" onClick={() => dispatch(clearCredentials())}>
            Cerrar sesión
          </Button>
        </div>
      </header>
      <main className="p-6">
        {view === 'board' ? <QuestBoard /> : <Dashboard />}
      </main>
    </div>
  )
}

function App() {
  return (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route
              path="/board"
              element={
                <ProtectedRoute>
                  <BoardPage />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </BrowserRouter>
      </QueryClientProvider>
    </Provider>
  )
}

export default App