// Seasonfall Beds: daily weather. Rain waters every bed, a dry
// wind pulls extra moisture out of the soil, sun is plain.

import { RAIN_GAIN, DRY_EXTRA_LOSS } from './config.js';

export const WEATHERS = {
  sunny: { id: 'sunny', name: 'Sunny' },
  rain: { id: 'rain', name: 'Rain' },
  dry: { id: 'dry', name: 'Dry wind' },
};

export function rollWeather(rng) {
  const roll = rng.next();
  if (roll < 0.25) return WEATHERS.rain;
  if (roll < 0.45) return WEATHERS.dry;
  return WEATHERS.sunny;
}

export function applyWeatherToBeds(beds, weather) {
  for (const bed of beds) {
    if (weather.id === 'rain') bed.moisture = Math.min(100, bed.moisture + RAIN_GAIN);
    if (weather.id === 'dry') bed.moisture = Math.max(0, bed.moisture - DRY_EXTRA_LOSS);
  }
}
