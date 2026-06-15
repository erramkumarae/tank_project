import { readFileSync, writeFileSync } from 'fs'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const __dirname = dirname(fileURLToPath(import.meta.url))
const SOURCE_FILE = join(__dirname, '..', '..', 'kml_pmc.kml')
const OUTPUT_FILE = join(__dirname, '..', 'public', 'kml_pmc.geojson')

const kml = readFileSync(SOURCE_FILE, 'utf-8')

function parseCoordinates(text) {
  return text
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((triplet) => {
      const [lng, lat] = triplet.split(',').map(Number)
      return [lng, lat]
    })
}

function cleanName(text) {
  return text
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
}

// Some placemarks carry the full tank attribute table as KML SchemaData.
function parseSchemaData(placemark) {
  const data = {}
  const schemaMatch = placemark.match(/<SchemaData[\s\S]*?<\/SchemaData>/)
  if (!schemaMatch) return data
  for (const match of schemaMatch[0].matchAll(
    /<SimpleData name="([^"]+)">([\s\S]*?)<\/SimpleData>/g,
  )) {
    data[match[1]] = cleanName(match[2])
  }
  return data
}

const features = []

for (const [placemark] of kml.matchAll(/<Placemark[\s\S]*?<\/Placemark>/g)) {
  const nameMatch = placemark.match(/<name>([\s\S]*?)<\/name>/)
  const name = nameMatch ? cleanName(nameMatch[1]) : null

  const descriptionMatch = placemark.match(/<description>([\s\S]*?)<\/description>/)
  const description = descriptionMatch ? cleanName(descriptionMatch[1]) : null

  const pointMatch = placemark.match(/<Point>[\s\S]*?<coordinates>([\s\S]*?)<\/coordinates>/)
  const polygonMatch = placemark.match(
    /<Polygon>[\s\S]*?<outerBoundaryIs>[\s\S]*?<coordinates>([\s\S]*?)<\/coordinates>/,
  )
  const lineMatch = placemark.match(/<LineString>[\s\S]*?<coordinates>([\s\S]*?)<\/coordinates>/)

  let geometry = null
  if (pointMatch) {
    const [coords] = parseCoordinates(pointMatch[1])
    if (coords) geometry = { type: 'Point', coordinates: coords }
  } else if (polygonMatch) {
    const ring = parseCoordinates(polygonMatch[1])
    if (ring.length >= 3) geometry = { type: 'Polygon', coordinates: [ring] }
  } else if (lineMatch) {
    const line = parseCoordinates(lineMatch[1])
    if (line.length >= 2) geometry = { type: 'LineString', coordinates: line }
  }

  if (!geometry) continue

  const properties = { name, ...parseSchemaData(placemark) }
  if (description && description !== name) properties.description = description

  features.push({ type: 'Feature', properties, geometry })
}

writeFileSync(OUTPUT_FILE, JSON.stringify({ type: 'FeatureCollection', features }))

console.log(`Wrote ${features.length} features to ${OUTPUT_FILE}`)
console.log(
  'By geometry type:',
  features.reduce((acc, f) => {
    acc[f.geometry.type] = (acc[f.geometry.type] ?? 0) + 1
    return acc
  }, {}),
)
