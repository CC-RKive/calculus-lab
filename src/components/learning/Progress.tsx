import { masteryLabel } from '../../lib/learning/mastery'

export function ProgressBar({ value, label }: { value: number; label: string }) {
  const pct = Math.round(value * 100)
  return (
    <div role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={label} className="h-2 rounded-full surface-2 overflow-hidden">
      <div className="h-full rounded-full" style={{ width: `${pct}%`, background: 'linear-gradient(90deg,var(--accent),var(--cyan))' }} />
    </div>
  )
}

const TONE = { none: 'muted', low: 'text-rose-500', mid: 'text-amber-500', high: 'text-emerald-500' }

export function MasteryBadge({ value }: { value: number }) {
  const m = masteryLabel(value)
  return <span className={`text-xs font-semibold ${TONE[m.tone]}`}>{m.label}{value > 0 ? ` · ${Math.round(value * 100)}%` : ''}</span>
}
