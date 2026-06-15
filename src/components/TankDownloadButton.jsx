import { useState } from 'react'
import { useClickOutside } from '../hooks/useClickOutside'
import { downloadTanksCSV } from '../lib/csv'
import { downloadTanksPDF } from '../lib/pdf'

export function TankDownloadButton({ config, tank }) {
  const [open, setOpen] = useState(false)
  const containerRef = useClickOutside(() => setOpen(false))

  const slug = tank[config.uniqueKey] ?? config.cardTitle(tank)

  const items = [
    {
      label: 'CSV',
      onClick: () => downloadTanksCSV(config, [tank], `${slug}.csv`),
    },
    {
      label: 'PDF',
      onClick: () => downloadTanksPDF(config, [tank], `${slug}.pdf`, config.cardTitle(tank)),
    },
  ]

  return (
    <div className="relative shrink-0" ref={containerRef}>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation()
          setOpen((value) => !value)
        }}
        aria-label="Download this tank's data"
        title="Download this tank's data"
        className="flex size-7 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-sky-600"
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
      </button>

      {open && (
        <div
          className="absolute right-0 z-20 mt-1 w-32 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-lg"
          onClick={(e) => e.stopPropagation()}
        >
          {items.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => {
                item.onClick()
                setOpen(false)
              }}
              className="block w-full px-3 py-1.5 text-left text-sm text-slate-600 transition hover:bg-slate-50 hover:text-sky-700"
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
