import { useEffect } from 'react'
import { TankDownloadButton } from './TankDownloadButton'
import { TankMap } from './TankMap'

export function TankDetailModal({ tank, config, onClose }) {
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [onClose])

  if (!tank) return null

  const mapUrl = config.mapUrl(tank)
  const coordinates = config.mapCoordinates?.(tank)

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 flex items-start justify-between gap-4 border-b border-slate-100 bg-white/90 px-6 py-4 backdrop-blur">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">{config.cardTitle(tank)}</h2>
            <p className="text-sm text-slate-500">{config.cardSubtitle(tank)}</p>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <TankDownloadButton config={config} tank={tank} />
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="rounded-full p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
            >
              <svg
                className="size-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        </div>

        <div className="grid gap-6 px-6 py-5 sm:grid-cols-2">
          {config.detailSections.map((section) => (
            <div key={section.title}>
              <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-sky-600">
                {section.title}
              </h3>
              <dl className="space-y-1.5">
                {section.fields.map(([label, getValue]) => (
                  <div key={label} className="flex justify-between gap-3 text-sm">
                    <dt className="text-slate-500">{label}</dt>
                    <dd className="text-right font-medium text-slate-800">
                      {getValue(tank) ?? '—'}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>

        {mapUrl && (
          <div className="border-t border-slate-100 px-6 py-3">
            <a
              href={mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-4 py-2 text-sm font-medium text-emerald-700 transition hover:bg-emerald-100"
            >
              <svg
                className="size-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M21 10c0 7-9 12-9 12s-9-5-9-12a9 9 0 1 1 18 0z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              View on Google Maps
            </a>
          </div>
        )}

        {coordinates && (
          <div className="border-t border-slate-100 px-6 py-3">
            <TankMap
              lat={coordinates.lat}
              lng={coordinates.lng}
              label={config.cardTitle(tank)}
              kmlUrl={config.kmlUrl}
            />
          </div>
        )}
      </div>
    </div>
  )
}
