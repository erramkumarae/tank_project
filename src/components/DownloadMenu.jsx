import { useState } from 'react'
import { useClickOutside } from '../hooks/useClickOutside'
import { downloadTanksCSV } from '../lib/csv'
import { downloadTanksPDF } from '../lib/pdf'

export function DownloadMenu({ config, results }) {
  const [open, setOpen] = useState(false)
  const containerRef = useClickOutside(() => setOpen(false))

  const items = [
    {
      label: 'Search results (CSV)',
      onClick: () => downloadTanksCSV(config, results, `${config.id}-search-results.csv`),
    },
    {
      label: 'Search results (PDF)',
      onClick: () =>
        downloadTanksPDF(
          config,
          results,
          `${config.id}-search-results.pdf`,
          `${config.title} - Search Results`,
        ),
    },
    {
      label: 'All tanks (CSV)',
      onClick: () => downloadTanksCSV(config, config.data, `${config.id}-all-tanks.csv`),
    },
    {
      label: 'All tanks (PDF)',
      onClick: () =>
        downloadTanksPDF(config, config.data, `${config.id}-all-tanks.pdf`, `${config.title} - All Tanks`),
    },
  ]

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 shadow-sm transition hover:border-sky-300 hover:text-sky-700"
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
          <path d="M12 3v12" />
          <path d="m7 10 5 5 5-5" />
          <path d="M5 21h14" />
        </svg>
        Download
        <svg
          className={`size-4 transition ${open ? 'rotate-180' : ''}`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {open && (
        <div className="absolute right-0 z-20 mt-2 w-52 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-lg">
          {items.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => {
                item.onClick()
                setOpen(false)
              }}
              className="block w-full px-4 py-2 text-left text-sm text-slate-600 transition hover:bg-slate-50 hover:text-sky-700"
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
