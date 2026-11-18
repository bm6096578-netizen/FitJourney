import type { AppState, DayPlan } from '../types'
import { planFor, workoutProgress } from './stats'

export type Update = (
  change: Partial<AppState> | ((s: AppState) => Partial<AppState>),
) => void

// Everything a screen needs: the data, a way to change it, and today's date.
export interface Ctx {
  state: AppState
  update: Update
  today: string
}

// Set how many sets of one exercise are done today.
export function setSets(c: Ctx, exerciseId: string, n: number): void {
  c.update((s) => ({
    prog: {
      ...s.prog,
      [c.today]: { ...(s.prog[c.today] ?? {}), [exerciseId]: n },
    },
  }))
}

// Save today as completed. Only works when every set is done.
// The record is keyed by date, so it can never be counted twice.
export function finishWorkout(c: Ctx): void {
  if (!workoutProgress(c.state, c.today).all) return
  const plan = planFor(c.state, c.today)
  c.update((s) => ({
    done: { ...s.done, [c.today]: { cat: plan.cat, count: plan.ex.length } },
  }))
}

export function toggleHabit(c: Ctx, id: string, date: string): void {
  c.update((s) => {
    const list = s.log[date] ?? []
    return {
      log: {
        ...s.log,
        [date]: list.includes(id) ? list.filter((x) => x !== id) : [...list, id],
      },
    }
  })
}

export function addWater(c: Ctx, ml: number): void {
  c.update((s) => ({
    water: { ...s.water, [c.today]: [...(s.water[c.today] ?? []), ml] },
  }))
}

export function removeWater(c: Ctx, index: number): void {
  c.update((s) => ({
    water: {
      ...s.water,
      [c.today]: (s.water[c.today] ?? []).filter((_, i) => i !== index),
    },
  }))
}

// Change one weekday's plan (category or exercises).
export function editDay(
  c: Ctx,
  dow: number,
  change: (d: DayPlan) => Partial<DayPlan>,
): void {
  c.update((s) => ({
    schedule: {
      ...s.schedule,
      [dow]: { ...s.schedule[dow], ...change(s.schedule[dow]) },
    },
  }))
}
