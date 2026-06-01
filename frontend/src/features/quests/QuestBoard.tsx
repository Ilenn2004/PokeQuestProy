import { useState }      from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useQuests }     from './useQuests'
import { QuestCard }     from './QuestCard'
import { QuestDetail }   from './QuestDetail'
import { setStatusFilter, setPriorityFilter, clearFilters } from './boardSlice'
import { Button }        from '@/components/ui/button'
import type { RootState } from '@/app/store'
import type { Quest }    from './types'

const COLUMNS = [
  { status: 'open',        label: '📋 Abiertas'    },
  { status: 'in_progress', label: '⚔️ En progreso'  },
  { status: 'submitted',   label: '📨 Enviadas'     },
  { status: 'approved',    label: '✅ Aprobadas'    },
]

const PRIORITIES = ['low', 'medium', 'high', 'critical']

export function QuestBoard() {
  const [selectedQuestId, setSelectedQuestId] = useState<number | null>(null)
  const dispatch = useDispatch()
  const filters  = useSelector((s: RootState) => s.board.filters)

  const { data: quests = [], isLoading, isError } = useQuests({
    status:   filters.status   ?? undefined,
    priority: filters.priority ?? undefined,
  })

  function getQuestsByStatus(status: string): Quest[] {
    return quests.filter(q => q.status === status)
  }

  return (
    <div className="space-y-4">

      {/* Filtros */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-medium text-slate-600">Prioridad:</span>
        {PRIORITIES.map(p => (
          <button
            key={p}
            onClick={() => dispatch(setPriorityFilter(filters.priority === p ? null : p))}
            className={`text-xs px-3 py-1 rounded-full border transition-colors ${
              filters.priority === p
                ? 'bg-slate-800 text-white border-slate-800'
                : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'
            }`}
          >
            {p}
          </button>
        ))}
        {(filters.status || filters.priority) && (
          <Button variant="ghost" className="text-xs h-7" onClick={() => dispatch(clearFilters())}>
            Limpiar filtros ✕
          </Button>
        )}
      </div>

      {/* Estados de UI */}
      {isLoading && (
        <p className="text-slate-400 text-sm">Cargando misiones...</p>
      )}
      {isError && (
        <p className="text-red-500 text-sm">Error al cargar las misiones.</p>
      )}
      {!isLoading && !isError && quests.length === 0 && (
        <p className="text-slate-400 text-sm">No hay misiones que mostrar.</p>
      )}

      {/* Columnas del tablero */}
      {!isLoading && !isError && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {COLUMNS.map(col => {
            const colQuests = getQuestsByStatus(col.status)
            return (
              <div key={col.status} className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-slate-700">{col.label}</h2>
                  <span className="text-xs bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full">
                    {colQuests.length}
                  </span>
                </div>
                <div className="space-y-2">
                  {colQuests.length === 0
                    ? <p className="text-xs text-slate-300 text-center py-4">Vacío</p>
                    : colQuests.map(quest => (
                        <QuestCard
                          key={quest.id}
                          quest={quest}
                          onSelect={setSelectedQuestId}   // ← solo este, sin duplicado
                        />
                      ))
                  }
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Panel lateral — FUERA del grid, se renderiza una sola vez */}
      {selectedQuestId && (
        <QuestDetail
          questId={selectedQuestId}
          onClose={() => setSelectedQuestId(null)}
        />
      )}

    </div>
  )
}