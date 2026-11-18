import type { Ctx } from '../lib/actions'
import { addDays, fmt, parse } from '../lib/dates'
import { computeStats, habitPct, waterTotal } from '../lib/stats'
import Bars from '../components/Bars'
import Heatmap from '../components/Heatmap'
import { card, muted } from '../ui'

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className={card}>
      <p className={`text-sm ${muted}`}>{label}</p>
      <p className="mt-1 text-3xl font-bold">{value}</p>
    </div>
  )
}

export default function Progress({ c }: { c: Ctx }) {
  const { state, today } = c
  const stats = computeStats(state, today)

  const weeks = Array.from({ length: 8 }, (_, i) => {
    const monday = addDays(stats.monday, -7 * (7 - i))
    let n = 0
    for (let k = 0; k < 7; k++) if (state.done[fmt(addDays(monday, k))]) n++
    return { label: `${monday.getMonth() + 1}/${monday.getDate()}`, value: (n / 7) * 100, tip: `${n} workouts` }
  })
  const habits = Array.from({ length: 14 }, (_, i) => {
    const k = fmt(addDays(parse(today), i - 13))
    return { label: k.slice(8), value: habitPct(state, k), tip: `${k}: ${habitPct(state, k)}%` }
  })
  const water = Array.from({ length: 7 }, (_, i) => {
    const k = fmt(addDays(parse(today), i - 6))
    const ml = waterTotal(state, k)
    return { label: k.slice(8), value: Math.min(100, (ml / state.goal) * 100), tip: `${k}: ${ml} ml` }
  })

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold">Progress</h1>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
        <Stat label="Current streak" value={stats.current} />
        <Stat label="Longest streak" value={stats.longest} />
        <Stat label="Workout days" value={stats.totalDays} />
        <Stat label="Exercises completed" value={stats.totalExercises} />
        <Stat label="This week" value={`${stats.weekPct}%`} />
        <Stat label="This month" value={`${stats.monthPct}%`} />
      </div>
      <Heatmap state={state} today={today} />
      <div className="grid gap-4 md:grid-cols-3">
        <section className={card}><h3 className="mb-3 font-bold">Workouts per week</h3><Bars color="bg-violet-500" items={weeks} /></section>
        <section className={card}><h3 className="mb-3 font-bold">Habit consistency</h3><Bars color="bg-green-500" items={habits} /></section>
        <section className={card}><h3 className="mb-3 font-bold">Water (7 days)</h3><Bars color="bg-sky-400" items={water} /></section>
      </div>
    </div>
  )
}
