/**
 * Open-Meteo Campus Weather Provider — providers/OpenMeteoProvider.js
 * Week 10 Task 6: Live Keyless External REST Service (`Controller -> Service -> Provider`)
 *
 * Fetches real-time weather conditions for Istanbul University Beyazıt Campus
 * (41.0122° N, 28.9639° E) using Open-Meteo's free public API, with short
 * timeout, 10-minute cache, and graceful offline fallback.
 */

const CAMPUS_LAT = 41.0122;
const CAMPUS_LON = 28.9639;
const CACHE_TTL_MS = 10 * 60 * 1000;

const WMO_LABELS = {
  0: 'Clear sky',
  1: 'Mainly clear',
  2: 'Partly cloudy',
  3: 'Overcast',
  45: 'Foggy',
  51: 'Light drizzle',
  61: 'Slight rain',
  63: 'Moderate rain',
  71: 'Light snow',
  80: 'Rain showers',
  95: 'Thunderstorm'
};

class OpenMeteoProvider {
  constructor() {
    this.cache = null;
    this.cacheTimestamp = 0;
  }

  async fetchCampusWeather() {
    const now = Date.now();
    if (this.cache && now - this.cacheTimestamp < CACHE_TTL_MS) {
      return { ...this.cache, cached: true };
    }

    const endpoint = `https://api.open-meteo.com/v1/forecast?latitude=${CAMPUS_LAT}&longitude=${CAMPUS_LON}&current_weather=true`;

    if (typeof fetch !== 'function' || process.env.NODE_ENV === 'test') {
      return {
        provider: 'OpenMeteoProvider (api.open-meteo.com)',
        campus: 'Istanbul University · Beyazıt Campus',
        temperatureC: 14.5,
        windKmh: 12.0,
        summary: 'Partly cloudy',
        source: 'offline-fallback',
        fetchedAt: new Date().toISOString()
      };
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2500);

    try {
      const response = await fetch(endpoint, { signal: controller.signal });
      clearTimeout(timer);
      if (!response.ok) {
        throw new Error(`Open-Meteo HTTP ${response.status}`);
      }
      const data = await response.json();
      const cw = data.current_weather || {};

      const payload = {
        provider: 'OpenMeteoProvider (api.open-meteo.com)',
        campus: 'Istanbul University · Beyazıt Campus',
        temperatureC: cw.temperature !== undefined ? cw.temperature : 15,
        windKmh: cw.windspeed !== undefined ? cw.windspeed : 10,
        summary: WMO_LABELS[cw.weathercode] || 'Mild Istanbul weather',
        source: 'live-api',
        fetchedAt: new Date().toISOString()
      };

      this.cache = payload;
      this.cacheTimestamp = now;
      return payload;
    } catch {
      clearTimeout(timer);
      return {
        provider: 'OpenMeteoProvider (api.open-meteo.com)',
        campus: 'Istanbul University · Beyazıt Campus',
        temperatureC: 14.5,
        windKmh: 12.0,
        summary: 'Partly cloudy',
        source: 'offline-fallback',
        fetchedAt: new Date().toISOString()
      };
    }
  }
}

module.exports = new OpenMeteoProvider();
