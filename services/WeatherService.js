/**
 * WeatherService — services/WeatherService.js
 * Week 10 Task 6: Layer 2 (Service) for Live Istanbul University Campus Weather
 * Flow: `ServiceController / MemberController / AdminController -> WeatherService -> OpenMeteoProvider`
 */

const OpenMeteoProvider = require('../providers/OpenMeteoProvider');

class WeatherService {
  static async getCampusWeather() {
    return OpenMeteoProvider.fetchCampusWeather();
  }
}

module.exports = WeatherService;
