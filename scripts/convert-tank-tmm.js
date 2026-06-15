import XLSX from 'xlsx'
import { writeFileSync } from 'fs'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const __dirname = dirname(fileURLToPath(import.meta.url))
const SOURCE_FILE = join(__dirname, '..', '..', 'tank_tmm.xlsx')
const OUTPUT_FILE = join(__dirname, '..', 'src', 'data', 'tank_tmm.json')

const SECTION_LABELS = {
  'additional tanks': 'Additional Tanks',
  'a-1 tanks': 'A-1 Tanks',
  'tank details extension': 'Tank Details Extension',
}

function parseDMS(value) {
  if (value === null || value === undefined) return null
  const nums = String(value).match(/\d+(?:\.\d+)?/g)
  if (!nums) return null
  const parts = nums.map(Number)

  let deg
  let min = 0
  let sec = 0
  if (parts.length >= 4) {
    // e.g. "78 0 23 ' 30\"" -> degrees, stray zero, minutes, seconds
    ;[deg, , min, sec] = parts
  } else if (parts.length === 3) {
    ;[deg, min, sec] = parts
  } else if (parts.length === 2) {
    ;[deg, min] = parts
  } else {
    ;[deg] = parts
  }

  return Number((deg + min / 60 + sec / 3600).toFixed(6))
}

function clean(value) {
  if (typeof value === 'string') {
    const trimmed = value.trim().replace(/\s+/g, ' ')
    return trimmed.length ? trimmed : null
  }
  return value ?? null
}

const workbook = XLSX.readFile(SOURCE_FILE)
const sheet = workbook.Sheets[workbook.SheetNames[0]]
const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: null })

const tanks = []
let currentSection = 'Main List'
let seq = 0

for (const row of rows) {
  const [slno, tankName, village, survey, lat, lng, ayacut, capacity, waterSpread, type] = row

  // Header rows (repeated in the sheet)
  if (slno === 'Sl.No') continue

  // Skip stray rows that carry only a survey number with no tank name
  if (tankName === null || tankName === '') continue

  // Section marker rows: a label in the Tank Name column with no
  // village/survey data alongside it
  if (village === null && survey === null) {
    const label = String(tankName).trim().replace(/\s+/g, ' ').toLowerCase()
    currentSection = SECTION_LABELS[label] ?? clean(tankName)
    continue
  }

  seq += 1
  tanks.push({
    'Unique Id': `TMM-${String(seq).padStart(3, '0')}`,
    Slno: slno,
    'Tank Name': clean(tankName),
    'Village Name': clean(village),
    'Survey Number': survey !== null ? String(survey).trim() : null,
    Latitude: clean(lat),
    Longitude: clean(lng),
    Latitude_Decimal: parseDMS(lat),
    Longitude_Decimal: parseDMS(lng),
    'Registered Ayacut Ha': ayacut,
    'Capacity Mcum': capacity,
    'Water Spread Area Ha': waterSpread,
    Type: clean(type),
    Section: currentSection,
  })
}

writeFileSync(OUTPUT_FILE, JSON.stringify({ data: tanks }, null, 2))

console.log(`Wrote ${tanks.length} tanks to ${OUTPUT_FILE}`)
console.log(
  'Sections:',
  [...new Set(tanks.map((t) => t.Section))],
)
console.log(
  'With coordinates:',
  tanks.filter((t) => t.Latitude_Decimal !== null).length,
)
