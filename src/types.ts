// One exercise inside a day's workout.
export interface Exercise {
  id: string
  name: string
  muscle: string
  sets: number
  reps: string // text, because it can be "12", "10 each" or "30 sec"
  rest: number // rest between sets, in seconds
  tip: string
  icon: string // an emoji for now
}

// The plan for one weekday.
export interface DayPlan {
  cat: string // category, e.g. "Lower Body" or "Rest Day"
  ex: Exercise[]
}

// A habit you track daily. "auto" habits tick themselves.
export interface Habit {
  id: string
  name: string
  auto?: 'workout' | 'water'
}

// Saved when you finish a workout. One per date.
export interface DoneRecord {
  cat: string
  count: number // how many exercises were completed
}

// Everything the app saves in localStorage.
export interface AppState {
  name: string
  goal: number // daily water goal in ml
  theme: 'light' | 'dark'
  schedule: Record<number, DayPlan> // 0 = Sunday ... 6 = Saturday
  done: Record<string, DoneRecord> // key is "YYYY-MM-DD"
  prog: Record<string, Record<string, number>> // date -> exercise id -> sets done
  habits: Habit[]
  log: Record<string, string[]> // date -> ids of habits ticked
  water: Record<string, number[]> // date -> list of drinks in ml
}