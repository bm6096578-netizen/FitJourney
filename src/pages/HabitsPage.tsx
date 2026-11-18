import { useState } from 'react'
import type { Ctx } from '../lib/actions'
import { addDays, fmt, parse } from '../lib/dates'
import { newId } from '../lib/defaults'
import { habitPct } from '../lib/stats'
import Bars from '../components/Bars'
import HabitList from '../components/HabitList'
import { btn, btnAlt, card, input } from '../ui'

export default function HabitsPage({ c }: { c: Ctx }) {
  const { state, today } = c
  const [date, setDate] = useState(today)
  const [name, setName] = useState('')
  const [editing, setEditing] = useState(false)

  const last14 = Array.from({ length: 14 }, (_, i) => fmt(addDays(parse(today), i - 13)))

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold">Habit Tracker</h1>
      <section className={card}>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button className={btnAlt} aria-label="Previous day" onClick={() => setDate(fmt(addDays(parse(date), -1)))}>{'<'}</button>
            <b>{date}</b>
            <button className={btnAlt} aria-label="Next day" disabled={date >= today} onClick={() => setDate(fmt(addDays(parse(date), 1)))}>{'>'}</button>
          </div>
          <b>{habitPct(state, date)}% complete</b>
        </div>

        {editing ? (
          <div className="space-y-2">
            {state.habits.map((h) => (
              <div key={h.id} className="flex gap-2">
                <input
                  className={input}
                  value={h.name}
                  onChange={(ev) => c.update((s) => ({ habits: s.habits.map((x) => (x.id === h.id ? { ...x, name: ev.target.value } : x)) }))}
                />
                <button className={btnAlt} onClick={() => c.update((s) => ({ habits: s.habits.filter((x) => x.id !== h.id) }))}>Delete</button>
              </div>
            ))}
          </div>
        ) : (
          <HabitList c={c} date={date} />
        )}

        <div className="mt-4 flex gap-2">
          <input className={input} placeholder="Add a custom habit" value={name} onChange={(ev) => setName(ev.target.value)} />
          <button className={btn} disabled={!name.trim()} onClick={() => { c.update((s) => ({ habits: [...s.habits, { id: newId(), name: name.trim() }] })); setName('') }}>Add</button>
          <button className={btnAlt} onClick={() => setEditing(!editing)}>{editing ? 'Done' : 'Edit'}</button>
        </div>
      </section>

      <section className={card}>
        <h3 className="mb-3 font-bold">Last 14 days</h3>
        <Bars color="bg-green-500" items={last14.map((k) => ({ label: k.slice(8), value: habitPct(state, k), tip: `${k}: ${habitPct(state, k)}%` }))} />
      </section>
    </div>
  )
}
