import XLSX from 'xlsx'
import { writeFileSync } from 'fs'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const __dirname = dirname(fileURLToPath(import.meta.url))
const SOURCE_FILE = join(__dirname, '..', '..', 'tanks details_ Pmc division.xlsx')
const OUTPUT_FILE = join(__dirname, '..', 'src', 'data', 'tank_pmc.json')

function clean(value) {
  if (typeof value === 'string') {
    const trimmed = value.trim().replace(/\s+/g, ' ')
    return trimmed.length ? trimmed : null
  }
  return value ?? null
}

// A handful of rows have the Sub Division as a bare number (3, 4) instead of
// "PMC Sub Div 3" / "PMC Sub Div 4" due to merged cells in the source sheet.
function cleanSubDivision(value) {
  if (typeof value === 'number') return `PMC Sub Div ${value}`
  return clean(value)
}

const workbook = XLSX.readFile(SOURCE_FILE)
const sheet = workbook.Sheets[workbook.SheetNames[0]]
const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: null })

const tanks = []

for (const row of rows.slice(1)) {
  const [
    ,
    slno,
    uniqueId,
    tankName,
    latitude,
    longitude,
    village,
    block,
    taluk,
    district,
    subBasin,
    basin,
    section,
    subDivision,
    division,
    circle,
    region,
    tankType,
    capMcm,
    ftl,
    mwl,
    tbl,
    storageDepth,
    ayacut,
    catchment,
    waterSpread,
    noOfWeirs,
    weirLength,
    noOfSluice,
    lowestSill,
    bundLength,
    designedDischarge,
  ] = row

  // Skip blank trailing rows and the "Total No. of tanks" summary row
  if (uniqueId === null) continue

  tanks.push({
    'Unique Id': clean(uniqueId),
    Slno: slno,
    'Tank Name': clean(tankName),
    Latitude: latitude,
    Longitude: longitude,
    Village: clean(village),
    Block: clean(block),
    Taluk: clean(taluk),
    District: clean(district),
    'Sub Basin': clean(subBasin),
    Basin: clean(basin),
    Section: clean(section),
    'Sub Division': cleanSubDivision(subDivision),
    Division: clean(division),
    Circle: clean(circle),
    Region: clean(region),
    'Tank Type': clean(tankType),
    Capacity_Mm3: capMcm,
    FTL_m: ftl,
    'MWL m': mwl,
    TBL_m: tbl,
    'Storage Depth m': storageDepth,
    'Ayacut area Ha': ayacut,
    'Catchment Area sq.km': catchment,
    'Water spread area ha': waterSpread,
    'No. of Weirs': noOfWeirs,
    'Weir Length m': weirLength,
    'No. of Sluice': noOfSluice,
    'Lowest Sill Level m': lowestSill,
    'Bund Length m': bundLength,
    'Designed discharge cusec': designedDischarge,
  })
}

writeFileSync(OUTPUT_FILE, JSON.stringify({ data: tanks }, null, 2))

console.log(`Wrote ${tanks.length} tanks to ${OUTPUT_FILE}`)
console.log(
  'With coordinates:',
  tanks.filter((t) => t.Latitude !== null && t.Longitude !== null).length,
)
console.log('Taluks:', [...new Set(tanks.map((t) => t.Taluk))])
