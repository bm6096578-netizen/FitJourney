import { useEffect, useState } from 'react'
import type { Ctx } from '../lib/actions'
import { finishWorkout, setSets } from '../lib/actions'
import { planFor, workoutProgress } from '../lib/stats'
import { btn, btnAlt, card, muted } from '../ui'

export default function Guided({ c, onClose }: { c: Ctx; onClose: () => void }) {
  const { state, today } = c
  const exercises = planFor(state, today).ex
  const [i, setI] = useState(0)
  const [rest, setRest] = useState(0)

  // Count the rest timer down once per second.
  useEffect(() => {
    if (rest <= 0) return undefined
    const id = setTimeout(() => setRest((r) => r - 1), 1000)
    return () => clearTimeout(id)
  }, [rest])

  const e = exercises[i]
  const progress = workoutProgress(state, today)
  const saved = Boolean(state.done[today])
  const doneSets = state.prog[today]?.[e.id] ?? 0

  const completeSet = () => {
    if (doneSets >= e.sets) return
    setSets(c, e.id, doneSets + 1)
    const isLast = doneSets + 1 === e.sets && i === exercises.length - 1
    if (!isLast && e.rest > 0) setRest(e.rest)
  }

  return (
    <div
      className="fixed inset-0 z-50 overflow-auto bg-amber-50 p-4 dark:bg-stone-900"
      style={{ paddingTop: 'max(1rem, env(safe-area-inset-top))', paddingBottom: 'max(1rem, env(safe-area-inset-bottom))' }}
    >
      <div className="mx-auto max-w-xl space-y-4">
        <div className="flex items-center justify-between">
          <button className={btnAlt} onClick={onClose}>Close</button>
          <span className={muted}>Exercise {i + 1} of {exercises.length}</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-stone-200 dark:bg-stone-700" role="progressbar" aria-valuenow={progress.pct}>
          <div className="h-full bg-green-500 transition-all" style={{ width: `${progress.pct}%` }} />
        </div>

        <div className={`${card} text-center`}>
          <div className="text-6xl">{e.icon}</div>
          <h2 className="mt-2 text-2xl font-bold">{e.name}</h2>
          <p className={muted}>{e.muscle}</p>
          <p className="my-3">{e.tip}</p>
          <p className="text-lg">
            <b>{e.sets}</b> sets x <b>{e.reps}</b> | rest {e.rest}s
          </p>
          <div className="my-4 flex justify-center gap-2">
            {Array.from({ length: e.sets }).map((_, k) => (
              <span key={k} className={`h-7 w-7 rounded-full ${k < doneSets ? 'bg-green-500' : 'bg-stone-200 dark:bg-stone-700'}`} />
            ))}
          </div>
          {rest > 0 ? (
            <div>
              <p className="text-4xl font-bold text-violet-600 dark:text-violet-300">{rest}s</p>
              <p className={muted}>Rest...</p>
              <button className={`${btnAlt} mt-2`} onClick={() => setRest(0)}>Skip rest</button>
            </div>
          ) : (
            <button className={btn} disabled={doneSets >= e.sets} onClick={completeSet}>
              {doneSets >= e.sets ? 'Exercise complete' : `Complete set ${doneSets + 1}`}
            </button>
          )}
        </div>

        <div className="flex gap-2">
          <button className={`${btnAlt} flex-1`} disabled={i === 0} onClick={() => { setI(i - 1); setRest(0) }}>Previous</button>
          <button className={`${btnAlt} flex-1`} disabled={i === exercises.length - 1} onClick={() => { setI(i + 1); setRest(0) }}>Next</button>
        </div>

        {saved ? (
          <div className={`${card} text-center`}>
            <p>Workout saved for today.</p>
            <button className={`${btn} mt-3`} onClick={onClose}>Back to dashboard</button>
          </div>
        ) : (
          <button className={`${btn} w-full`} disabled={!progress.all} onClick={() => { finishWorkout(c); onClose() }}>
            {progress.all ? 'Finish workout' : `Finish workout (${progress.total - progress.finished} sets left)`}
          </button>
        )}
      </div>
    </div>
  )
}
