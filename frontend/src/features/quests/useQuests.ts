import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api }   from '@/lib/api'
import type { Quest } from './types'

interface QuestFilters {
  status?:   string | null
  priority?: string | null
}

// Listar misiones con filtros
export function useQuests(filters: QuestFilters = {}) {
  const params: Record<string, string> = {}
  if (filters.status)   params.status   = filters.status
  if (filters.priority) params.priority = filters.priority

  return useQuery({
    queryKey: ['quests', filters],
    queryFn:  async () => {
      const { data } = await api.get<Quest[]>('/quests/', { params })
      return data
    },
  })
}

// Crear misión
export function useCreateQuest() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: Partial<Quest>) =>
      api.post<Quest>('/quests/', payload).then(r => r.data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['quests'] }),
  })
}

// Cambiar estado de misión
export function useChangeQuestStatus() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) =>
      api.post<Quest>(`/quests/${id}/change_status/`, { status }).then(r => r.data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['quests'] }),
  })
}