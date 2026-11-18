import type { Ctx } from '../lib/actions'
import { addWater, removeWater } from '../lib/actions'
import { waterTotal } from '../lib/stats'
import { btnAlt, card, muted } from '../ui'

export default function Water({ c }: { c: Ctx }) {
  const { state, today } = c
  const total = waterTotal(state, today)
  const pct = Math.min(100, Math.round((total / state.goal) * 100))
  const R = 44
  const C = 2 * Math.PI * R
  const drinks = state.water[today] ?? []

  return (
    <section className={card}>
      <h3 className="mb-3 font-bold">Water intake</h3>
      <div className="flex items-center gap-4">
        <svg width="110" height="110" viewBox="0 0 110 110" role="img" aria-label={`${pct}% of water goal`}>
          <circle cx="55" cy="55" r={R} fill="none" strokeWidth="9" className="stroke-stone-200 dark:stroke-stone-700" />
          <circle
            cx="55" cy="55" r={R} fill="none" strokeWidth="9" strokeLinecap="round"
            strokeDasharray={C} strokeDashoffset={C * (1 - pct / 100)}
            transform="rotate(-90 55 55)"
            className="stroke-violet-500 transition-all duration-500"
          />
          <text x="55" y="61" textAnchor="middle" fontSize="20" fontWeight="700" className="fill-stone-800 dark:fill-stone-100">
            {pct}%
          </text>
        </svg>
        <div>
          <p className="text-2xl font-bold">{total} ml</p>
          <p className={`text-sm ${muted}`}>
            {Math.max(0, state.goal - total)} ml left of {state.goal}
          </p>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {[150, 250, 500].map((n) => (
          <button key={n} className={btnAlt} onClick={() => addWater(c, n)}>
            +{n}
          </button>
        ))}
      </div>
      {drinks.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {drinks.map((n, i) => (
            <button
              key={i}
              aria-label={`Remove ${n} ml`}
              onClick={() => removeWater(c, i)}
              className="rounded-full border border-stone-300 px-3 py-0.5 text-xs dark:border-stone-600"
            >
              {n} x
            </button>
          ))}
        </div>
      )}
    </section>
  )
}
