import { useState } from 'react'
import type { Ctx } from '../lib/actions'
import { editDay } from '../lib/actions'
import { CATEGORIES, DAY_NAMES, WEEK_ORDER } from '../lib/defaults'
import { btn, btnAlt, card, input, muted } from '../ui'

export default function Settings({ c }: { c: Ctx }) {
  const { state } = c
  const [confirming, setConfirming] = useState(false)

  return (
    <div className="max-w-2xl space-y-4">
      <h1 className="text-3xl font-bold">Settings</h1>
      <section className={`${card} space-y-4`}>
        <label className={`block text-sm ${muted}`}>Your name
          <input className={input} value={state.name} onChange={(ev) => c.update({ name: ev.target.value })} />
        </label>
        <label className={`block text-sm ${muted}`}>Daily water goal (ml)
          <input className={input} type="number" min={500} step={100} value={state.goal}
            onChange={(ev) => c.update({ goal: Math.max(500, parseInt(ev.target.value) || 500) })} />
        </label>
        <div className="flex items-center justify-between">
          <span>Theme</span>
          <button className={btnAlt} onClick={() => c.update({ theme: state.theme === 'dark' ? 'light' : 'dark' })}>
            {state.theme === 'dark' ? 'Switch to light' : 'Switch to dark'}
          </button>
        </div>
      </section>

      <section className={card}>
        <h3 className="mb-3 font-bold">Weekly schedule</h3>
        <div className="space-y-2">
          {WEEK_ORDER.map((dow) => (
            <div key={dow} className="flex items-center gap-3">
              <span className="w-10">{DAY_NAMES[dow]}</span>
              <select className={input} value={state.schedule[dow].cat} onChange={(ev) => editDay(c, dow, () => ({ cat: ev.target.value }))}>
                {CATEGORIES.map((x) => <option key={x}>{x}</option>)}
              </select>
            </div>
          ))}
        </div>
        <p className={`mt-2 text-xs ${muted}`}>Edit exercises in the Planner and habits on the Habits page.</p>
      </section>

      <section className={card}>
        <h3 className="mb-2 font-bold">Reset workout history</h3>
        <p className={`mb-3 text-sm ${muted}`}>Clears all completed workouts and unfinished sets. Habits and water history are kept.</p>
        {confirming ? (
          <div className="flex gap-2">
            <button className={btn} onClick={() => { c.update({ done: {}, prog: {} }); setConfirming(false) }}>Yes, reset everything</button>
            <button className={btnAlt} onClick={() => setConfirming(false)}>Cancel</button>
          </div>
        ) : (
          <button className={btnAlt} onClick={() => setConfirming(true)}>Reset history</button>
        )}
      </section>
    </div>
  )
}
