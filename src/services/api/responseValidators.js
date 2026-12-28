export function validateForecastResponse(data) {
  if (!data || typeof data !== 'object') {
    throw new Error('Invalid forecast response: payload is not an object.');
  }
  if (data.error) {
    throw new Error(data.reason || 'Open-Meteo forecast API returned an error.');
  }
  if (!data.current || typeof data.current !== 'object') {
    throw new Error('Invalid forecast response: missing current weather block.');
  }
  if (!data.hourly || !Array.isArray(data.hourly.time)) {
    throw new Error('Invalid forecast response: missing hourly timeline.');
  }
  if (!data.daily || !Array.isArray(data.daily.time)) {
    throw new Error('Invalid forecast response: missing daily timeline.');
  }
  return data;
}

export function validateGeocodingResponse(data) {
  if (!data || typeof data !== 'object') {
    throw new Error('Invalid geocoding response.');
  }
  if (data.error) {
    throw new Error(data.reason || 'Geocoding API error.');
  }
  return Array.isArray(data.results) ? data.results : [];
}

export function validateAirQualityResponse(data) {
  if (!data || typeof data !== 'object') {
    throw new Error('Invalid air quality response.');
  }
  if (data.error) {
    throw new Error(data.reason || 'Air quality API error.');
  }
  if (!data.current && !data.hourly) {
    throw new Error('Air quality response has no current or hourly measurements.');
  }
  return data;
}

export function validateMarineResponse(data) {
  if (!data || typeof data !== 'object') {
    throw new Error('Invalid marine response.');
  }
  if (data.error) {
    throw new Error(data.reason || 'Marine API error.');
  }
  return data;
}

export function validateFloodResponse(data) {
  if (!data || typeof data !== 'object') {
    throw new Error('Invalid flood response.');
  }
  if (data.error) {
    throw new Error(data.reason || 'Flood API error.');
  }
  return data;
}

export function validateArchiveResponse(data) {
  if (!data || typeof data !== 'object') {
    throw new Error('Invalid historical weather response.');
  }
  if (data.error) {
    throw new Error(data.reason || 'Historical weather API error.');
  }
  if (!data.daily || !Array.isArray(data.daily.time)) {
    throw new Error('Historical response missing daily series.');
  }
  return data;
}
