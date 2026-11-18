import type { Ctx } from '../lib/actions'
import { toggleHabit } from '../lib/actions'
import { isHabitDone } from '../lib/stats'
import { muted } from '../ui'

export default function HabitList({ c, date }: { c: Ctx; date: string }) {
  const { state } = c
  if (state.habits.length === 0) {
    return <p className={muted}>No habits yet. Add one on the Habits page.</p>
  }
  return (
    <ul className="space-y-2">
      {state.habits.map((h) => (
        <li key={h.id}>
          <label className="flex cursor-pointer items-center gap-3">
            <input
              type="checkbox"
              className="h-5 w-5 accent-violet-600"
              checked={isHabitDone(state, h, date)}
              disabled={Boolean(h.auto)}
              onChange={() => toggleHabit(c, h.id, date)}
            />
            <span>{h.name}</span>
            {h.auto && <span className={`text-xs ${muted}`}>auto</span>}
          </label>
        </li>
      ))}
    </ul>
  )
}
