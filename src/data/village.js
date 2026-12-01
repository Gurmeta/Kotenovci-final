export const VILLAGE = {
  name: 'Котеновци',
  lat: 43.28719,
  lng: 23.07184,
  municipality: 'Берковица',
  province: 'Монтана',
  elevation: 343,
  population: 98, // НСИ, към 31.12.2025 (Уикипедия)
  postalCode: 3522,
  distanceToBerkovitsa: 26,
  distanceToMontana: 27,
  distanceToSofia: 107,
}

// General address published on the municipality website
export const MUNICIPALITY_EMAIL = 'ob@berkovitsa.com'

export const SANCTUARY = {
  name: 'Тракийско светилище и крепост',
  lat: 43.29946,
  lng: 23.07098,
}

// Coordinates synced with /public/map/data.json so clicking "View on map" focuses the exact POI.
export const ATTRACTIONS_META = [
  { id: 'sanctuary', category: 'heritage', coords: '43.2995, 23.0710', lat: 43.29946, lng: 23.07098, galleryIndex: 1 },
  { id: 'church', category: 'heritage', coords: '43.2866, 23.0725', lat: 43.28660, lng: 23.07250, galleryIndex: 4 },
  { id: 'zlatitsa', category: 'nature', coords: '43.2882, 23.0702', lat: 43.28820, lng: 23.07020, galleryIndex: 5 },
  { id: 'tserovski', category: 'nature', coords: '43.3140, 23.0560', lat: 43.31400, lng: 23.05600, galleryIndex: 0 },
  { id: 'zdravitsa', category: 'nature', coords: '43.2920, 23.0610', lat: 43.29200, lng: 23.06100, galleryIndex: 3 },
  { id: 'trails', category: 'nature', coords: '43.3005, 23.0650', lat: 43.30050, lng: 23.06500, galleryIndex: 2 },
  { id: 'architecture', category: 'culture', coords: '43.2872, 23.0718', lat: 43.28719, lng: 23.07184, galleryIndex: 3 },
]

export const ROUTE_ORIGINS = [
  { id: 'sofia', distanceKm: 107, durationMin: 130 },
  { id: 'montana', distanceKm: 27, durationMin: 45 },
  { id: 'berkovitsa', distanceKm: 26, durationMin: 40 },
]

export const BULGARIA_CENTER = [42.7339, 25.4858]
export const BULGARIA_ZOOM = 7
export const VILLAGE_ZOOM = 14
