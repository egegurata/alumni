/**
 * ApiServiceController — controllers/ApiServiceController.js
 * Week 10: External Service Endpoints strictly following `Controller -> Service -> Provider`
 */

const MailService = require('../services/MailService');
const MediaService = require('../services/MediaService');
const WeatherService = require('../services/WeatherService');

class ApiServiceController {
  static async getServicesStatus(req, res) {
    return res.status(200).json({
      architecture: 'Controller -> Service -> Provider',
      services: {
        mailing: MailService.getStatus(),
        media: MediaService.getStatus(),
        campusWeather: {
          provider: 'OpenMeteoProvider (api.open-meteo.com)',
          configured: true,
          mode: 'public-rest-api'
        }
      }
    });
  }

  static async getCampusWeather(req, res, next) {
    try {
      const weather = await WeatherService.getCampusWeather();
      return res.status(200).json({
        flow: 'ApiServiceController -> WeatherService -> OpenMeteoProvider',
        weather
      });
    } catch (error) {
      return next(error);
    }
  }

  static getMediaStatus(req, res) {
    return res.status(200).json({
      flow: 'ApiServiceController -> MediaService -> CloudinaryProvider',
      media: MediaService.getStatus()
    });
  }
}

module.exports = ApiServiceController;
