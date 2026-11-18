import type { Ctx } from '../lib/actions'
import Heatmap from '../components/Heatmap'
import { card, muted } from '../ui'

export default function History({ c }: { c: Ctx }) {
  const records = Object.entries(c.state.done).sort((a, b) => b[0].localeCompare(a[0]))
  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold">Activity History</h1>
      <Heatmap state={c.state} today={c.today} />
      <section className={card}>
        <h3 className="mb-3 font-bold">Completed workouts</h3>
        {records.length === 0 ? (
          <p className={muted}>Nothing yet. Finish a workout and it will appear here and on the graph.</p>
        ) : (
          <ul className="space-y-2">
            {records.map(([date, r]) => (
              <li key={date} className="flex justify-between border-b border-stone-200 pb-2 dark:border-stone-700">
                <span>{date}</span>
                <span>{r.cat}</span>
                <span className={muted}>{r.count} exercises</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
