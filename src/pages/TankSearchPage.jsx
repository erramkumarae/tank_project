import { useMemo, useState } from 'react'
import { useTankSearch } from '../hooks/useTankSearch'
import { reconcileFilters } from '../lib/filters'
import { SearchBar } from '../components/SearchBar'
import { FilterBar } from '../components/FilterBar'
import { TankCard } from '../components/TankCard'
import { TankDetailModal } from '../components/TankDetailModal'
import { DownloadMenu } from '../components/DownloadMenu'

export function TankSearchPage({ config }) {
  const { query, setQuery, results } = useTankSearch(config.data, config.searchKeys)
  const [selectedTank, setSelectedTank] = useState(null)
  const [filters, setFilters] = useState({})

  const filteredResults = useMemo(() => {
    if (!config.filterFields) return results
    return results.filter((tank) =>
      config.filterFields.every(({ field }) => !filters[field] || tank[field] === filters[field]),
    )
  }, [results, filters, config.filterFields])

  return (
    <>
      <header className="bg-gradient-to-br from-sky-600 via-sky-500 to-emerald-500">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <h1 className="text-2xl font-bold text-white sm:text-3xl">{config.title}</h1>
          <p className="mt-1 text-sm text-sky-50">
            {config.description} · {config.data.length} tanks
          </p>
          <div className="mt-5">
            <SearchBar value={query} onChange={setQuery} />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        {config.filterFields && (
          <FilterBar
            data={config.data}
            filterFields={config.filterFields}
            filters={filters}
            onFilterChange={(field, value) =>
              setFilters((prev) =>
                reconcileFilters(config.data, config.filterFields, { ...prev, [field]: value }),
              )
            }
            onClear={() => setFilters({})}
          />
        )}

        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-slate-500">
            {filteredResults.length} {filteredResults.length === 1 ? 'tank' : 'tanks'} found
          </p>
          <DownloadMenu config={config} results={filteredResults} />
        </div>

        {filteredResults.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredResults.map((tank) => (
              <TankCard
                key={tank[config.uniqueKey]}
                tank={tank}
                config={config}
                onSelect={setSelectedTank}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
            <p className="text-lg font-medium text-slate-700">No tanks found</p>
            <p className="mt-1 text-sm text-slate-500">
              Try a different tank name or check your spelling.
            </p>
          </div>
        )}
      </main>

      <TankDetailModal tank={selectedTank} config={config} onClose={() => setSelectedTank(null)} />
    </>
  )
}
