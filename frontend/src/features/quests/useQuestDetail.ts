import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'
import type { Quest, Comment, Evidence } from './types'

// Detalle completo de una misión
export function useQuestDetail(id: number) {
  return useQuery({
    queryKey: ['quest', id],
    queryFn:  () => api.get<Quest>(`/quests/${id}/`).then(r => r.data),
    enabled:  !!id,
  })
}

// Agregar comentario
export function useAddComment(questId: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (content: string) =>
      api.post<Comment>(`/quests/${questId}/comments/`, { content }).then(r => r.data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['quest', questId] }),
  })
}

// Agregar evidencia
export function useAddEvidence(questId: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (notes: string) =>
      api.post<Evidence>(`/quests/${questId}/evidences/`, { notes }).then(r => r.data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['quest', questId] }),
  })
}

// Revisar misión (approve / reject)
export function useReviewQuest(questId: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (action: 'approve' | 'reject') =>
      api.post<Quest>(`/quests/${questId}/review/`, { action }).then(r => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['quest', questId] })
      queryClient.invalidateQueries({ queryKey: ['quests'] })
    },
  })
}