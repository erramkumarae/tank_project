import { getFilterOptions } from '../lib/filters'

export function FilterBar({ data, filterFields, filters, onFilterChange, onClear }) {
  const hasActiveFilters = Object.values(filters).some(Boolean)

  return (
    <div className="mb-4 flex flex-wrap items-center gap-3">
      {filterFields.map(({ field, label }) => (
        <select
          key={field}
          value={filters[field] ?? ''}
          onChange={(e) => onFilterChange(field, e.target.value)}
          className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 shadow-sm outline-none transition hover:border-sky-300 focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
        >
          <option value="">All {label}</option>
          {getFilterOptions(data, filters, field).map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      ))}
      {hasActiveFilters && (
        <button
          type="button"
          onClick={onClear}
          className="rounded-full px-3 py-2 text-sm font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
        >
          Clear filters
        </button>
      )}
    </div>
  )
}
