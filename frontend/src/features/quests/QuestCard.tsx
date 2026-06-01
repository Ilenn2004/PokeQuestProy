import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { Quest } from './types'

const priorityColors: Record<string, string> = {
  low:      'bg-slate-100 text-slate-600',
  medium:   'bg-blue-100  text-blue-700',
  high:     'bg-orange-100 text-orange-700',
  critical: 'bg-red-100   text-red-700',
}

interface Props {
  quest:    Quest
  onSelect: (id: number) => void
}

export function QuestCard({ quest, onSelect }: Props) {
  const doneTasks  = quest.tasks.filter(t => t.is_done).length
  const totalTasks = quest.tasks.length

  return (
    <Card 
    className="cursor-pointer hover:shadow-md transition-shadow"
    onClick={() => onSelect(quest.id)}
    >
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-sm font-semibold leading-tight">
            {quest.title}
          </CardTitle>
          <span className={`text-xs px-2 py-0.5 rounded-full font-medium shrink-0 ${priorityColors[quest.priority]}`}>
            {quest.priority_display}
          </span>
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        {quest.description && (
          <p className="text-xs text-slate-500 line-clamp-2">{quest.description}</p>
        )}
        {totalTasks > 0 && (
          <div className="flex items-center gap-2">
            <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-green-400 rounded-full transition-all"
                style={{ width: `${(doneTasks / totalTasks) * 100}%` }}
              />
            </div>
            <span className="text-xs text-slate-400">{doneTasks}/{totalTasks}</span>
          </div>
        )}
        <div className="flex items-center justify-between text-xs text-slate-400">
          {quest.assigned_to_email
            ? <span>👤 {quest.assigned_to_email.split('@')[0]}</span>
            : <span>Sin asignar</span>
          }
          {quest.due_date && <span>📅 {quest.due_date}</span>}
        </div>
      </CardContent>
    </Card>
  )
}