import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'

interface QuestByStatus {
  status: string
  count:  number
}

interface UpcomingQuest {
  id:       number
  title:    string
  due_date: string
  status:   string
  priority: string
}

interface ActivityItem {
  action:       string
  entity_type:  string
  entity_id:    number
  metadata:     Record<string, any>
  created_at:   string
  actor__email: string
}

interface TopTrainer {
  trainer__email: string
  total_points:   number
}

export interface DashboardData {
  quests_by_status: QuestByStatus[]
  upcoming_due:     UpcomingQuest[]
  recent_activity:  ActivityItem[]
  top_trainers:     TopTrainer[]
}

export function useDashboard() {
  return useQuery({
    queryKey: ['dashboard'],
    queryFn:  () => api.get<DashboardData>('/dashboard/').then(r => r.data),
    refetchInterval: 30000,   // refresca cada 30 segundos
  })
}