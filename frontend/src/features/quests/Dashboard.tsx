import { useDashboard } from './useDashboard'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

const STATUS_LABELS: Record<string, string> = {
  draft:       '📝 Draft',
  open:        '📋 Abiertas',
  in_progress: '⚔️ En progreso',
  submitted:   '📨 Enviadas',
  approved:    '✅ Aprobadas',
  rejected:    '❌ Rechazadas',
  closed:      '🔒 Cerradas',
}

const PRIORITY_COLORS: Record<string, string> = {
  low:      'text-slate-500',
  medium:   'text-blue-600',
  high:     'text-orange-600',
  critical: 'text-red-600',
}

const ACTION_LABELS: Record<string, string> = {
  quest_created:  '🆕 Misión creada',
  status_changed: '🔄 Estado cambiado',
  quest_approved: '✅ Misión aprobada',
  quest_rejected: '❌ Misión rechazada',
  comment_added:  '💬 Comentario agregado',
  reward_earned:  '🏆 Recompensa ganada',
}

export function Dashboard() {
  const { data, isLoading, isError } = useDashboard()

  if (isLoading) return <p className="text-slate-400 text-sm">Cargando dashboard...</p>
  if (isError)   return <p className="text-red-500 text-sm">Error al cargar el dashboard.</p>
  if (!data)     return null

  const totalQuests = data.quests_by_status.reduce((sum, s) => sum + s.count, 0)

  return (
    <div className="space-y-6">

      {/* Misiones por estado */}
      <section>
        <h2 className="text-sm font-semibold text-slate-700 mb-3">
          Misiones del equipo — {totalQuests} en total
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {data.quests_by_status.map(s => (
            <Card key={s.status}>
              <CardContent className="pt-4">
                <p className="text-2xl font-bold text-slate-800">{s.count}</p>
                <p className="text-xs text-slate-500 mt-1">
                  {STATUS_LABELS[s.status] ?? s.status}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <div className="grid md:grid-cols-3 gap-6">

        {/* Vencimientos próximos */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">📅 Vencen pronto</CardTitle>
          </CardHeader>
          <CardContent>
            {data.upcoming_due.length === 0
              ? <p className="text-xs text-slate-300">Sin vencimientos próximos.</p>
              : data.upcoming_due.map(q => (
                  <div key={q.id} className="py-2 border-b border-slate-50 last:border-0">
                    <p className="text-sm font-medium text-slate-700 truncate">{q.title}</p>
                    <div className="flex items-center justify-between mt-0.5">
                      <span className={`text-xs ${PRIORITY_COLORS[q.priority]}`}>
                        {q.priority}
                      </span>
                      <span className="text-xs text-slate-400">{q.due_date}</span>
                    </div>
                  </div>
                ))
            }
          </CardContent>
        </Card>

        {/* Actividad reciente */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">🕐 Actividad reciente</CardTitle>
          </CardHeader>
          <CardContent>
            {data.recent_activity.length === 0
              ? <p className="text-xs text-slate-300">Sin actividad reciente.</p>
              : data.recent_activity.map((item, i) => (
                  <div key={i} className="py-2 border-b border-slate-50 last:border-0">
                    <p className="text-xs font-medium text-slate-700">
                      {ACTION_LABELS[item.action] ?? item.action}
                    </p>
                    <p className="text-xs text-slate-400 truncate">{item.actor__email}</p>
                  </div>
                ))
            }
          </CardContent>
        </Card>

        {/* Top trainers */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">🏆 Top Trainers</CardTitle>
          </CardHeader>
          <CardContent>
            {data.top_trainers.length === 0
              ? <p className="text-xs text-slate-300">Sin recompensas asignadas aún.</p>
              : data.top_trainers.map((t, i) => (
                  <div key={i} className="flex items-center justify-between py-2 border-b border-slate-50 last:border-0">
                    <p className="text-xs text-slate-700 truncate">{t.trainer__email}</p>
                    <span className="text-xs font-bold text-amber-600">{t.total_points} pts</span>
                  </div>
                ))
            }
          </CardContent>
        </Card>

      </div>
    </div>
  )
}