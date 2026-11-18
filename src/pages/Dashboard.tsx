import { useState } from 'react'
import { addDays, fmt, parse } from '../lib/dates'
import { DAY_NAMES, WEEK_ORDER } from '../lib/defaults'
import { computeStats, habitPct, planFor, workoutProgress } from '../lib/stats'
import { finishWorkout, setSets } from '../lib/actions'
import type { Ctx } from '../lib/actions'
import { btn, card, muted } from '../ui'
import Water from '../components/Water'
import HabitList from '../components/HabitList'
import Guided from '../components/Guided'

export default function Dashboard({ c }: { c: Ctx }) {
  const { state, today } = c
  const [guided, setGuided] = useState(false)

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'
  const plan = planFor(state, today)
  const isRest = plan.cat === 'Rest Day'
  const progress = workoutProgress(state, today)
  const stats = computeStats(state, today)
  const completed = Boolean(state.done[today])
  const dateText = parse(today).toLocaleDateString(undefined, {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  })

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold">{greeting}{state.name ? `, ${state.name}` : ''}</h1>
        <p className={muted}>{dateText}</p>
      </header>

      <div className="grid gap-6 md:grid-cols-3">
        <section className={`${card} md:col-span-2`}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className={`text-sm ${muted}`}>{"Today's workout"}</p>
              <h2 className="text-2xl font-bold text-violet-700 dark:text-violet-300">{plan.cat}</h2>
            </div>
            {!isRest && plan.ex.length > 0 && (
              <button className={btn} onClick={() => setGuided(true)}>
                {completed ? 'Review workout' : progress.finished > 0 ? 'Continue workout' : "Start Today's Workout"}
              </button>
            )}
          </div>

          {isRest ? (
            <p className={`mt-4 ${muted}`}>Rest day. Recover well. Your streak is safe today.</p>
          ) : plan.ex.length === 0 ? (
            <p className={`mt-4 ${muted}`}>No exercises planned yet. Add some in the Planner.</p>
          ) : (
            <>
              <div className="my-4 flex items-center gap-3">
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-stone-200 dark:bg-stone-700">
                  <div className="h-full bg-green-500 transition-all" style={{ width: `${progress.pct}%` }} />
                </div>
                <b>{progress.pct}%</b>
              </div>
              <ul className="space-y-2">
                {plan.ex.map((e) => {
                  const checked = (state.prog[today]?.[e.id] ?? 0) >= e.sets
                  return (
                    <li key={e.id}>
                      <label className={`flex cursor-pointer items-center gap-3 rounded-2xl border border-stone-200 p-3 dark:border-stone-700 ${checked ? 'bg-green-50 dark:bg-green-950' : ''}`}>
                        <input
                          type="checkbox"
                          className="h-5 w-5 accent-violet-600"
                          checked={checked}
                          onChange={() => setSets(c, e.id, checked ? 0 : e.sets)}
                        />
                        <span className="text-3xl">{e.icon}</span>
                        <div className="flex-1">
                          <p className="font-semibold">{e.name}</p>
                          <p className={`text-sm ${muted}`}>{e.muscle} | {e.sets} x {e.reps} | rest {e.rest}s</p>
                          <p className={`text-xs ${muted}`}>{e.tip}</p>
                        </div>
                      </label>
                    </li>
                  )
                })}
              </ul>
              {progress.all && !completed && (
                <button className={`${btn} mt-4 w-full`} onClick={() => finishWorkout(c)}>Finish workout</button>
              )}
            </>
          )}
        </section>

        <div className="space-y-6">
          <section className={card}>
            <p className={`text-sm ${muted}`}>Current streak</p>
            <p className="text-4xl font-bold">{stats.current} <span className={`text-base ${muted}`}>days</span></p>
            <p className={`text-sm ${muted}`}>Longest: {stats.longest}</p>
          </section>
          <Water c={c} />
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <section className={card}>
          <h3 className="mb-3 font-bold">Daily habits ({habitPct(state, today)}%)</h3>
          <HabitList c={c} date={today} />
        </section>
        <section className={card}>
          <h3 className="mb-3 font-bold">This week ({stats.weekPct}%)</h3>
          <div className="flex gap-2">
            {WEEK_ORDER.map((dow, i) => {
              const date = fmt(addDays(stats.monday, i))
              const rest = state.schedule[dow].cat === 'Rest Day'
              const done = Boolean(state.done[date])
              const tone = done ? 'bg-green-500 text-white' : rest ? 'bg-stone-200 dark:bg-stone-700' : 'bg-stone-100 dark:bg-stone-900'
              return (
                <div key={date} className="flex-1 text-center">
                  <p className={`mb-1 text-xs ${muted}`}>{DAY_NAMES[dow]}</p>
                  <div className={`grid h-9 place-items-center rounded-xl text-xs ${tone} ${date === today ? 'ring-2 ring-violet-500' : ''}`}>
                    {done ? 'Done' : rest ? 'Rest' : ''}
                  </div>
                </div>
              )
            })}
          </div>
        </section>
      </div>

      {guided && plan.ex.length > 0 && <Guided c={c} onClose={() => setGuided(false)} />}
    </div>
  )
}
