import { Link } from 'react-router-dom'
import { melurConfig } from '../config/melur'
import { tmmConfig } from '../config/tmm'
import { pmcConfig } from '../config/pmc'
import tnwrdLogo from '../assets/tnwrd-logo.png'

const datasets = [melurConfig, tmmConfig, pmcConfig]

export function Home() {
  return (
    <>
      <div className="bg-gradient-to-br from-sky-600 via-sky-500 to-emerald-500">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-4 py-16 text-center sm:px-6">
          <img
            src={tnwrdLogo}
            alt="Tamil Nadu Water Resources Department"
            className="size-28 rounded-full bg-white p-2 shadow-lg sm:size-32"
          />
          <p className="text-sm font-semibold uppercase tracking-widest text-sky-100">
            Tamil Nadu Water Resources Department
          </p>
          <h1 className="text-3xl font-bold text-white sm:text-4xl">Tamil Nadu Tank Register</h1>
          <p className="mx-auto max-w-2xl text-base text-sky-50">
            Search irrigation tank records across taluks. Pick a register below to look up a
            tank by name and view its full details, including capacity, ayacut area and map
            location.
          </p>
        </div>
      </div>

      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-6 sm:grid-cols-2">
          {datasets.map((dataset) => (
            <Link
              key={dataset.id}
              to={`/${dataset.id}`}
              className="group flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-sky-300 hover:shadow-lg"
            >
              <span className="flex size-12 items-center justify-center rounded-xl bg-sky-100 text-sky-600 transition group-hover:bg-sky-600 group-hover:text-white">
                <svg
                  className="size-6"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M2 12h20" />
                  <path d="M5 12a7 5 0 0 1 14 0" />
                  <path d="M5 12v6a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-6" />
                </svg>
              </span>
              <h2 className="text-xl font-semibold text-slate-900 group-hover:text-sky-700">
                {dataset.title}
              </h2>
              <p className="text-sm text-slate-500">{dataset.description}</p>
              <p className="mt-auto flex items-center gap-1 text-sm font-medium text-sky-600">
                {dataset.data.length} tanks · Search by name
                <svg
                  className="size-4 transition group-hover:translate-x-1"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M5 12h14" />
                  <path d="m12 5 7 7-7 7" />
                </svg>
              </p>
            </Link>
          ))}
        </div>
      </main>
    </>
  )
}
