// Returns the sorted, distinct values available for `targetField`, restricted
// to rows that match every *other* active filter. This makes each dropdown's
// options depend on what's currently selected in the other dropdowns.
export function getFilterOptions(data, filters, targetField) {
  const values = new Set()
  for (const tank of data) {
    const matches = Object.entries(filters).every(
      ([field, value]) => field === targetField || !value || tank[field] === value,
    )
    if (matches && tank[targetField]) values.add(tank[targetField])
  }
  return [...values].sort()
}

// After a filter changes, clear any other selected filter whose value is no
// longer reachable given the new combination (repeats until stable, since
// clearing one filter can in turn invalidate another).
export function reconcileFilters(data, filterFields, filters) {
  let next = filters
  let changed = true
  while (changed) {
    changed = false
    for (const { field } of filterFields) {
      if (!next[field]) continue
      if (!getFilterOptions(data, next, field).includes(next[field])) {
        next = { ...next, [field]: '' }
        changed = true
      }
    }
  }
  return next
}
