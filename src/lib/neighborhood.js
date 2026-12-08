// Neighborhood helpers. Every home in homes.json carries a `neighborhood`
// (written by scripts/build-homes.mjs). Screens never hard-code a neighborhood
// name: they read it from the home, or list the ones present in the data.

// Distinct neighborhood names in the loaded homes, A to Z.
export function neighborhoodNames(homes) {
  return [...new Set(homes.map((h) => h.neighborhood).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'en'))
}

// ["Fremont", "Magnolia", "Queen Anne"] -> "Fremont, Magnolia and Queen Anne"
export function listNames(names) {
  if (names.length <= 1) return names.join('')
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`
}

// Where the map opens: the middle of the area the homes cover (Queen Anne, Magnolia and Fremont
// together are about 5.3 km tall and 5.9 km wide). A 390 px phone shows about 5 km at zoom 13,
// so phones open one step further out. Pins stay the top homes only (see pins.js).
export const MAP_START_CENTER = [47.6474, -122.3798]
export const mapStartZoom = (viewportWidth) => (viewportWidth < 700 ? 12 : 13)
