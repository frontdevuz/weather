export function isValidCoordinate(lat, lon) {
  const numLat = Number(lat);
  const numLon = Number(lon);
  return (
    Number.isFinite(numLat) &&
    Number.isFinite(numLon) &&
    numLat >= -90 &&
    numLat <= 90 &&
    numLon >= -180 &&
    numLon <= 180
  );
}

export function sanitizeSearchQuery(input) {
  if (typeof input !== 'string') return '';
  return input.replace(/[<>{}]/g, '').trim().slice(0, 120);
}

export function normalizeCoordinates(lat, lon) {
  if (!isValidCoordinate(lat, lon)) {
    throw new Error(`Invalid coordinates: latitude=${lat}, longitude=${lon}`);
  }
  return {
    latitude: Number(Number(lat).toFixed(4)),
    longitude: Number(Number(lon).toFixed(4)),
  };
}
