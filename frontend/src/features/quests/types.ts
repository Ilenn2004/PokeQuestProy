export interface QuestTask {
  id:          number
  quest:       number
  title:       string
  description: string
  is_done:     boolean
  position:    number
  created_at:  string
}

export interface QuestAssignment {
  id:                number
  quest:             number
  trainer:           number
  trainer_email:     string
  assigned_by:       number
  assigned_by_email: string
  assigned_at:       string
  status:            string
  status_display:    string
}

export interface Comment {
  id:           number
  quest:        number
  author:       number
  author_email: string
  content:      string
  created_at:   string
}

export interface Evidence {
  id:                 number
  quest:              number
  uploaded_by:        number
  uploaded_by_email:  string
  file:               string | null
  notes:              string
  created_at:         string
}

export interface Quest {
  id:                 number
  title:              string
  description:        string
  status:             string
  status_display:     string
  priority:           string
  priority_display:   string
  created_by:         number
  created_by_email:   string
  assigned_to:        number | null
  assigned_to_email:  string | null
  due_date:           string | null
  created_at:         string
  updated_at:         string
  tasks:              QuestTask[]
  comments:           Comment[]
  evidences:          Evidence[]
  assignments:        QuestAssignment[]
}

export type QuestStatus   = 'draft' | 'open' | 'in_progress' | 'submitted' | 'approved' | 'rejected' | 'closed'
export type QuestPriority = 'low' | 'medium' | 'high' | 'critical'