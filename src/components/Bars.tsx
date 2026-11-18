export interface BarItem {
  label: string
  value: number // 0 to 100
  tip: string
}

export default function Bars({ items, color }: { items: BarItem[]; color: string }) {
  return (
    <div className="flex h-28 items-end gap-1.5">
      {items.map((b, i) => (
        <div key={i} title={b.tip} className="flex h-full flex-1 flex-col items-center justify-end">
          <div
            className={`w-full rounded-md transition-all ${color}`}
            style={{ height: `${Math.max(b.value, 2)}%` }}
          />
          <span className="mt-1 text-[9px] text-stone-500">{b.label}</span>
        </div>
      ))}
    </div>
  )
}
