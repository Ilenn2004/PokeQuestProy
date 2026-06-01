import { createSlice, PayloadAction } from '@reduxjs/toolkit'

interface BoardFilters {
  status:   string | null
  priority: string | null
}

interface BoardState {
  filters: BoardFilters
}

const initialState: BoardState = {
  filters: {
    status:   null,
    priority: null,
  },
}

const boardSlice = createSlice({
  name: 'board',
  initialState,
  reducers: {
    setStatusFilter(state, action: PayloadAction<string | null>) {
      state.filters.status = action.payload
    },
    setPriorityFilter(state, action: PayloadAction<string | null>) {
      state.filters.priority = action.payload
    },
    clearFilters(state) {
      state.filters.status   = null
      state.filters.priority = null
    },
  },
})

export const { setStatusFilter, setPriorityFilter, clearFilters } = boardSlice.actions
export default boardSlice.reducer