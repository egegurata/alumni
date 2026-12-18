/**
 * Cloudinary Cloud Media Provider — providers/CloudinaryProvider.js
 * Week 10 Task 6: Additional External Service Provider (`Controller -> Service -> Provider`)
 *
 * Supports Cloudinary unsigned/signed upload API via CLOUDINARY_CLOUD_NAME,
 * CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET, with deterministic DiceBear
 * initials avatar fallback when Cloudinary credentials are not configured.
 */

const crypto = require('crypto');

class CloudinaryProvider {
  getConfig() {
    const cloudName = (process.env.CLOUDINARY_CLOUD_NAME || '').trim();
    const apiKey = (process.env.CLOUDINARY_API_KEY || '').trim();
    const apiSecret = (process.env.CLOUDINARY_API_SECRET || '').trim();

    const configured = Boolean(
      cloudName &&
      apiKey &&
      apiSecret &&
      !cloudName.startsWith('your_')
    );

    return {
      cloudName,
      apiKey,
      apiSecret,
      configured,
      mode: configured ? 'cloudinary-live' : 'dicebear-fallback'
    };
  }

  getStatus() {
    const cfg = this.getConfig();
    return {
      provider: 'CloudinaryProvider (cloudinary.com)',
      configured: cfg.configured,
      mode: cfg.mode,
      cloudName: cfg.configured ? cfg.cloudName : null
    };
  }

  buildFallbackAvatarUrl(seed = 'IU MIS') {
    return `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(seed)}&backgroundColor=0f2342&textColor=ffffff`;
  }

  async uploadRemoteImage(imageUrl, publicIdPrefix = 'alumni-avatar') {
    const cfg = this.getConfig();
    if (!cfg.configured || typeof fetch !== 'function') {
      return {
        provider: 'CloudinaryProvider',
        mode: 'direct-url-passthrough',
        url: imageUrl
      };
    }

    const timestamp = Math.floor(Date.now() / 1000);
    const folder = 'iu-mis-alumni/avatars';
    const publicId = `${publicIdPrefix}-${timestamp}`;
    const toSign = `folder=${folder}&public_id=${publicId}&timestamp=${timestamp}${cfg.apiSecret}`;
    const signature = crypto.createHash('sha1').update(toSign).digest('hex');

    const formData = new URLSearchParams({
      file: imageUrl,
      api_key: cfg.apiKey,
      timestamp: String(timestamp),
      folder,
      public_id: publicId,
      signature
    });

    const response = await fetch(`https://api.cloudinary.com/v1_1/${cfg.cloudName}/image/upload`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: formData.toString()
    });

    if (!response.ok) {
      throw new Error(`Cloudinary upload failed with HTTP ${response.status}`);
    }

    const data = await response.json();
    return {
      provider: 'CloudinaryProvider',
      mode: 'cloudinary-live',
      url: data.secure_url || imageUrl,
      publicId: data.public_id
    };
  }
}

module.exports = new CloudinaryProvider();
