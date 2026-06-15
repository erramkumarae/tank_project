import { badgeLabel, badgeStyle } from '../lib/badge'
import { TankDownloadButton } from './TankDownloadButton'

export function TankCard({ tank, config, onSelect }) {
  const badgeValue = config.badge(tank)

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onSelect(tank)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onSelect(tank)
        }
      }}
      className="group flex cursor-pointer flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-lg font-semibold text-slate-900 group-hover:text-sky-700">
          {config.cardTitle(tank)}
        </h3>
        <div className="flex shrink-0 items-center gap-1">
          {badgeValue && (
            <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${badgeStyle(badgeValue)}`}>
              {badgeLabel(badgeValue)}
            </span>
          )}
          <TankDownloadButton config={config} tank={tank} />
        </div>
      </div>

      <p className="text-sm text-slate-500">{config.cardSubtitle(tank)}</p>

      <div className="mt-1 grid grid-cols-2 gap-3 border-t border-slate-100 pt-3 text-sm">
        {config.cardStats(tank).map((stat) => (
          <div key={stat.label}>
            <p className="text-slate-400">{stat.label}</p>
            <p className="font-medium text-slate-700">{stat.value ?? '—'}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
