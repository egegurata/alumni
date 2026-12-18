/**
 * MediaService — services/MediaService.js
 * Week 10 Task 6: Layer 2 (Service) for Cloud Media & Profile Avatars
 * Flow: `MemberController -> MediaService -> CloudinaryProvider`
 */

const CloudinaryProvider = require('../providers/CloudinaryProvider');

class MediaService {
  static getStatus() {
    return CloudinaryProvider.getStatus();
  }

  static resolveAvatarUrl(user = {}) {
    if (user.avatarUrl && String(user.avatarUrl).trim() !== '') {
      return String(user.avatarUrl).trim();
    }
    return CloudinaryProvider.buildFallbackAvatarUrl(user.name || user.email || 'IU MIS');
  }

  static async processAvatar(imageUrl, userId) {
    if (!imageUrl || typeof imageUrl !== 'string' || !/^https?:\/\//i.test(imageUrl.trim())) {
      const err = new Error('VALIDATION_ERROR: Avatar URL must start with http:// or https://');
      err.statusCode = 400;
      err.reason = 'Avatar URL must be a valid HTTP/HTTPS image URL.';
      throw err;
    }
    return CloudinaryProvider.uploadRemoteImage(imageUrl.trim(), `user-${userId}`);
  }
}

module.exports = MediaService;
