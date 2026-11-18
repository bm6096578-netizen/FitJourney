import { useState } from 'react'
import { addDays, fmt, parse } from '../lib/dates'
import { DAY_NAMES } from '../lib/defaults'
import type { AppState } from '../types'
import { btnAlt, card, muted } from '../ui'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const LEVELS = [
  'bg-stone-200 dark:bg-stone-700',
  'bg-green-200 dark:bg-green-900',
  'bg-green-400 dark:bg-green-700',
  'bg-green-600 dark:bg-green-500',
]

export default function Heatmap({ state, today }: { state: AppState; today: string }) {
  const thisYear = Number(today.slice(0, 4))
  const [year, setYear] = useState(thisYear)

  // Build the grid: blank cells before Jan 1, then every day of the year.
  const cells: (string | null)[] = []
  const first = new Date(year, 0, 1)
  for (let i = 0; i < first.getDay(); i++) cells.push(null)
  for (let d = first; d.getFullYear() === year; d = addDays(d, 1)) cells.push(fmt(d))
  const weeks: (string | null)[][] = []
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7))

  const level = (k: string): number => {
    const r = state.done[k]
    if (!r) return 0
    return r.count >= 6 ? 3 : r.count >= 4 ? 2 : 1
  }
  const tip = (k: string): string => {
    const rec = state.done[k]
    const planned = state.schedule[parse(k).getDay()].cat
    if (rec) return `${k} - ${rec.cat} - Completed (${rec.count} exercises)`
    if (k > today) return `${k} - ${planned} - Upcoming`
    return `${k} - ${planned} - ${planned === 'Rest Day' ? 'Rest day' : 'Not completed'}`
  }
  const total = Object.keys(state.done).filter((k) => k.startsWith(String(year))).length

  return (
    <section className={card}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-bold">{total} workouts in {year}</h3>
        <div className="flex items-center gap-2">
          <button className={btnAlt} aria-label="Previous year" onClick={() => setYear(year - 1)}>{'<'}</button>
          <b>{year}</b>
          <button className={btnAlt} aria-label="Next year" disabled={year >= thisYear} onClick={() => setYear(year + 1)}>{'>'}</button>
        </div>
      </div>
      <div className="overflow-x-auto pb-2">
        <div className="flex min-w-max gap-[3px]">
          <div className={`mr-1 flex flex-col gap-[3px] text-[10px] ${muted}`}>
            <div className="h-4" />
            {DAY_NAMES.map((d, i) => (
              <div key={d} className="h-3 leading-3">{i % 2 === 1 ? d : ''}</div>
            ))}
          </div>
          {weeks.map((w, wi) => {
            const m = w.find((k) => k !== null && k.slice(8) === '01')
            return (
              <div key={wi} className="flex flex-col gap-[3px]">
                <div className={`h-4 whitespace-nowrap text-[10px] ${muted}`}>
                  {m ? MONTHS[Number(m.slice(5, 7)) - 1] : ''}
                </div>
                {[0, 1, 2, 3, 4, 5, 6].map((di) => {
                  const k = w[di]
                  if (!k) return <div key={di} className="h-3 w-3" />
                  return (
                    <div
                      key={di}
                      title={tip(k)}
                      className={`h-3 w-3 rounded-[3px] ${LEVELS[level(k)]} ${k > today ? 'opacity-30' : ''} ${k === today ? 'ring-2 ring-violet-500' : ''}`}
                    />
                  )
                })}
              </div>
            )
          })}
        </div>
      </div>
      <div className={`mt-2 flex items-center justify-end gap-1.5 text-xs ${muted}`}>
        Less
        {LEVELS.map((l) => <span key={l} className={`h-3 w-3 rounded-[3px] ${l}`} />)}
        More
      </div>
    </section>
  )
}
