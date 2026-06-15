export function googleMapsUrl(lat, lng) {
  if (lat === null || lat === undefined || lng === null || lng === undefined) return null
  return `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`
}
