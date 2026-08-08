interface Props {
  value: number
  color?: string
  showLabel?: boolean
  size?: 'sm' | 'md'
}

/** Thin rounded progress bar (0–100), brand-colored by default. */
export default function ProgressBar({ value, color = '#465fff', showLabel = false, size = 'md' }: Props) {
  const pct = Math.max(0, Math.min(100, value))
  const h = size === 'sm' ? 'h-1.5' : 'h-2'
  return (
    <div className="flex items-center gap-2">
      <div className={`w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800 ${h}`}>
        <div className={`${h} rounded-full transition-all`} style={{ width: `${pct}%`, backgroundColor: color }} />
      </div>
      {showLabel && <span className="shrink-0 text-xs font-medium text-muted">{pct}%</span>}
    </div>
  )
}
