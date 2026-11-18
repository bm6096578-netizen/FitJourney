import { useState } from 'react'
import type { Ctx } from '../lib/actions'
import { editDay } from '../lib/actions'
import { CATEGORIES, DAY_NAMES, WEEK_ORDER, newId } from '../lib/defaults'
import type { Exercise } from '../types'
import { btn, btnAlt, card, input, muted } from '../ui'

export default function Planner({ c }: { c: Ctx }) {
  const { state } = c
  const [dow, setDow] = useState(new Date().getDay())
  const [name, setName] = useState('')
  const day = state.schedule[dow]

  const patch = (id: string, p: Partial<Exercise>) =>
    editDay(c, dow, (d) => ({ ex: d.ex.map((x) => (x.id === id ? { ...x, ...p } : x)) }))

  const addExercise = () => {
    if (!name.trim()) return
    const fresh: Exercise = {
      id: newId(), name: name.trim(), muscle: 'Custom', sets: 3, reps: '10',
      rest: 45, tip: 'Your custom exercise.', icon: '*',
    }
    editDay(c, dow, (d) => ({ ex: [...d.ex, fresh] }))
    setName('')
  }

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold">Workout Planner</h1>
      <div className="flex gap-2 overflow-x-auto pb-1">
        {WEEK_ORDER.map((k) => (
          <button
            key={k}
            onClick={() => setDow(k)}
            className={`min-w-24 rounded-2xl px-3 py-2 text-center transition ${k === dow ? 'bg-violet-600 text-white' : 'bg-white dark:bg-stone-800'}`}
          >
            <b>{DAY_NAMES[k]}</b>
            <span className="block whitespace-nowrap text-xs opacity-80">{state.schedule[k].cat.split(' ')[0]}</span>
          </button>
        ))}
      </div>

      <section className={card}>
        <label className="mb-4 flex flex-wrap items-center gap-3">
          <span className={muted}>Category</span>
          <select className={`${input} w-auto`} value={day.cat} onChange={(ev) => editDay(c, dow, () => ({ cat: ev.target.value }))}>
            {CATEGORIES.map((x) => <option key={x}>{x}</option>)}
          </select>
        </label>
        {day.ex.length === 0 && <p className={muted}>No exercises on this day.</p>}
        <div className="space-y-3">
          {day.ex.map((x) => (
            <div key={x.id} className="rounded-2xl border border-stone-200 p-3 dark:border-stone-700">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-semibold">{x.name}</p>
                  <p className={`text-sm ${muted}`}>{x.muscle} | {x.tip}</p>
                </div>
                <button className={btnAlt} onClick={() => editDay(c, dow, (d) => ({ ex: d.ex.filter((y) => y.id !== x.id) }))}>
                  Remove
                </button>
              </div>
              <div className="mt-2 grid grid-cols-3 gap-2 text-xs">
                <label className={muted}>Sets
                  <input className={input} type="number" min={1} value={x.sets}
                    onChange={(ev) => patch(x.id, { sets: Math.max(1, parseInt(ev.target.value) || 1) })} />
                </label>
                <label className={muted}>Reps
                  <input className={input} value={x.reps} onChange={(ev) => patch(x.id, { reps: ev.target.value })} />
                </label>
                <label className={muted}>Rest (s)
                  <input className={input} type="number" min={0} value={x.rest}
                    onChange={(ev) => patch(x.id, { rest: Math.max(0, parseInt(ev.target.value) || 0) })} />
                </label>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-4 flex gap-2">
          <input className={input} placeholder="New exercise name" value={name} onChange={(ev) => setName(ev.target.value)} />
          <button className={btn} disabled={!name.trim()} onClick={addExercise}>Add</button>
        </div>
      </section>
    </div>
  )
}
