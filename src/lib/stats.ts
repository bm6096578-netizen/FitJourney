import type { AppState, DayPlan, Habit } from '../types'
import { addDays, fmt, parse } from './dates'

// The plan for a given date, based on its weekday.
export function planFor(s: AppState, date: string): DayPlan {
  return s.schedule[parse(date).getDay()]
}

export function isRestDay(s: AppState, date: string): boolean {
  return planFor(s, date).cat === 'Rest Day'
}

export interface Stats {
  current: number
  longest: number
  totalDays: number
  totalExercises: number
  weekPct: number
  monthPct: number
  monday: Date // the Monday of the current week
}

export function computeStats(s: AppState, today: string): Stats {
  const done = s.done

  // Current streak: walk backwards from today.
  // A completed day adds 1. A rest day, or today (still to do), is skipped.
  // A missed scheduled workout day ends the streak.
  let current = 0
  for (let d = parse(today), i = 0; i < 800; i++, d = addDays(d, -1)) {
    const k = fmt(d)
    if (done[k]) current++
    else if (isRestDay(s, k) || k === today) continue
    else break
  }

  // Longest streak: walk forward from the first completed day to today.
  const keys = Object.keys(done).sort()
  let longest = 0
  if (keys.length > 0) {
    let run = 0
    for (let d = parse(keys[0]); fmt(d) <= today; d = addDays(d, 1)) {
      const k = fmt(d)
      if (done[k]) {
        run++
        longest = Math.max(longest, run)
      } else if (!isRestDay(s, k) && k !== today) {
        run = 0
      }
    }
  }

  // Percentage of scheduled workout days completed, from a start date up to today.
  const share = (from: Date): number => {
    let scheduled = 0
    let completed = 0
    for (let d = from; fmt(d) <= today; d = addDays(d, 1)) {
      const k = fmt(d)
      if (!isRestDay(s, k)) {
        scheduled++
        if (done[k]) completed++
      }
    }
    return scheduled ? Math.round((completed / scheduled) * 100) : 0
  }

  const t = parse(today)
  const monday = addDays(t, -((t.getDay() + 6) % 7))
  const totalExercises = keys.reduce((sum, k) => sum + (done[k].count || 0), 0)

  return {
    current,
    longest,
    totalDays: keys.length,
    totalExercises,
    weekPct: share(monday),
    monthPct: share(new Date(t.getFullYear(), t.getMonth(), 1)),
    monday,
  }
}

// How much of today's workout is finished, counted in sets.
export function workoutProgress(s: AppState, date: string) {
  const plan = planFor(s, date)
  const sets = s.prog[date] ?? {}
  let total = 0
  let finished = 0
  for (const e of plan.ex) {
    total += e.sets
    finished += Math.min(sets[e.id] ?? 0, e.sets)
  }
  return {
    total,
    finished,
    pct: total ? Math.round((finished / total) * 100) : 0,
    all: total > 0 && finished === total,
  }
}

export function waterTotal(s: AppState, date: string): number {
  return (s.water[date] ?? []).reduce((a, b) => a + b, 0)
}

// Automatic habits tick themselves from other data. The rest use the saved log.
export function isHabitDone(s: AppState, h: Habit, date: string): boolean {
  if (h.auto === 'workout') return Boolean(s.done[date])
  if (h.auto === 'water') return waterTotal(s, date) >= s.goal
  return (s.log[date] ?? []).includes(h.id)
}

export function habitPct(s: AppState, date: string): number {
  if (s.habits.length === 0) return 0
  const n = s.habits.filter((h) => isHabitDone(s, h, date)).length
  return Math.round((n / s.habits.length) * 100)
}
