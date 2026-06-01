import { useState }      from 'react'
import { useSelector }   from 'react-redux'
import { useQuestDetail, useAddComment, useAddEvidence, useReviewQuest } from './useQuestDetail'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import type { RootState } from '@/app/store'

interface Props {
  questId: number
  onClose: () => void
}

export function QuestDetail({ questId, onClose }: Props) {
  const user               = useSelector((s: RootState) => s.auth.user)
  const { data: quest, isLoading } = useQuestDetail(questId)
  const addComment         = useAddComment(questId)
  const addEvidence        = useAddEvidence(questId)
  const reviewQuest        = useReviewQuest(questId)

  const [commentText,  setCommentText]  = useState('')
  const [evidenceNote, setEvidenceNote] = useState('')

  const canReview = user?.role === 'reviewer'
                 || user?.role === 'quest_master'
                 || user?.role === 'team_admin'

  if (isLoading) return <p className="text-slate-400 text-sm p-4">Cargando misión...</p>
  if (!quest)    return null

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex justify-end">
      <div className="bg-white w-full max-w-lg h-full overflow-y-auto shadow-xl">

        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-start justify-between gap-4">
          <div>
            <h2 className="font-bold text-slate-800">{quest.title}</h2>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">
                {quest.status_display}
              </span>
              <span className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full">
                {quest.priority_display}
              </span>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 text-xl">✕</button>
        </div>

        <div className="p-6 space-y-6">

          {/* Descripción */}
          {quest.description && (
            <section>
              <h3 className="text-sm font-semibold text-slate-700 mb-1">Descripción</h3>
              <p className="text-sm text-slate-500">{quest.description}</p>
            </section>
          )}

          {/* Tareas */}
          <section>
            <h3 className="text-sm font-semibold text-slate-700 mb-2">
              Tareas ({quest.tasks.filter(t => t.is_done).length}/{quest.tasks.length})
            </h3>
            {quest.tasks.length === 0
              ? <p className="text-xs text-slate-300">Sin tareas registradas.</p>
              : quest.tasks.map(task => (
                  <div key={task.id} className="flex items-center gap-2 py-1">
                    <span>{task.is_done ? '✅' : '⬜'}</span>
                    <span className={`text-sm ${task.is_done ? 'line-through text-slate-400' : 'text-slate-700'}`}>
                      {task.title}
                    </span>
                  </div>
                ))
            }
          </section>

          {/* Asignados */}
          <section>
            <h3 className="text-sm font-semibold text-slate-700 mb-2">Asignados</h3>
            {quest.assignments.length === 0
              ? <p className="text-xs text-slate-300">Sin trainers asignados.</p>
              : quest.assignments.map(a => (
                  <div key={a.id} className="text-sm text-slate-600 py-0.5">
                    👤 {a.trainer_email}
                    <span className="text-xs text-slate-400 ml-2">({a.status_display})</span>
                  </div>
                ))
            }
          </section>

          {/* Evidencias */}
          <section>
            <h3 className="text-sm font-semibold text-slate-700 mb-2">Evidencias</h3>
            {quest.evidences.map(e => (
              <div key={e.id} className="bg-slate-50 rounded p-3 text-sm text-slate-600 mb-2">
                <p className="font-medium text-xs text-slate-400 mb-1">{e.uploaded_by_email}</p>
                <p>{e.notes}</p>
              </div>
            ))}
            <div className="space-y-2 mt-2">
              <textarea
                value={evidenceNote}
                onChange={e => setEvidenceNote(e.target.value)}
                placeholder="Agrega una nota de evidencia..."
                className="w-full border border-slate-200 rounded px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-slate-400"
                rows={2}
              />
              <Button
                size="sm"
                variant="outline"
                disabled={!evidenceNote.trim() || addEvidence.isPending}
                onClick={() => {
                  addEvidence.mutate(evidenceNote)
                  setEvidenceNote('')
                }}
              >
                Enviar evidencia
              </Button>
            </div>
          </section>

          {/* Revisión — solo para reviewer, quest_master y team_admin */}
          {canReview && quest.status === 'submitted' && (
            <section>
              <h3 className="text-sm font-semibold text-slate-700 mb-2">Revisión</h3>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  className="bg-green-600 hover:bg-green-700"
                  disabled={reviewQuest.isPending}
                  onClick={() => reviewQuest.mutate('approve')}
                >
                  ✅ Aprobar
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  disabled={reviewQuest.isPending}
                  onClick={() => reviewQuest.mutate('reject')}
                >
                  ❌ Rechazar
                </Button>
              </div>
            </section>
          )}

          {/* Comentarios */}
          <section>
            <h3 className="text-sm font-semibold text-slate-700 mb-2">
              Comentarios ({quest.comments.length})
            </h3>
            <div className="space-y-2 mb-3">
              {quest.comments.length === 0
                ? <p className="text-xs text-slate-300">Sin comentarios aún.</p>
                : quest.comments.map(c => (
                    <div key={c.id} className="bg-slate-50 rounded p-3">
                      <p className="text-xs font-medium text-slate-400 mb-1">{c.author_email}</p>
                      <p className="text-sm text-slate-700">{c.content}</p>
                    </div>
                  ))
              }
            </div>
            <div className="space-y-2">
              <textarea
                value={commentText}
                onChange={e => setCommentText(e.target.value)}
                placeholder="Escribe un comentario..."
                className="w-full border border-slate-200 rounded px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-slate-400"
                rows={2}
              />
              <Button
                size="sm"
                disabled={!commentText.trim() || addComment.isPending}
                onClick={() => {
                  addComment.mutate(commentText)
                  setCommentText('')
                }}
              >
                Comentar
              </Button>
            </div>
          </section>

        </div>
      </div>
    </div>
  )
}