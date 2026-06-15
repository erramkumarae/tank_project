const TYPE_STYLES = {
  system: 'bg-sky-100 text-sky-700',
  nonsystem: 'bg-amber-100 text-amber-700',
}

const TYPE_LABELS = {
  system: 'System',
  nonsystem: 'Non-System',
}

function normalizeType(value) {
  return String(value).toLowerCase().replace(/[^a-z]/g, '')
}

export function badgeStyle(value) {
  if (!value) return 'bg-slate-100 text-slate-600'
  return TYPE_STYLES[normalizeType(value)] ?? 'bg-slate-100 text-slate-600'
}

export function badgeLabel(value) {
  if (!value) return null
  return TYPE_LABELS[normalizeType(value)] ?? value.trim()
}
