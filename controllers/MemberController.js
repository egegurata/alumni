/**
 * MemberController — controllers/MemberController.js
 * Week 09 Task 7: User-Specific Authenticated Pages (/dashboard, /profile, /my-jobs, /my-applications)
 */

const User = require('../models/User');
const JobPosting = require('../models/JobPosting');
const Application = require('../models/Application');
const Announcement = require('../models/Announcement');
const MemberView = require('../views/MemberView');

class MemberController {
  static async getDashboard(req, res, next) {
    try {
      const [myJobs, myApplications, announcements] = await Promise.all([
        JobPosting.findByUserId(req.user.id),
        Application.findByUser(req.user.id),
        Announcement.findAll()
      ]);

      let weather = null;
      try {
        const WeatherService = require('../services/WeatherService');
        weather = await WeatherService.getCampusWeather();
      } catch {
        // Optional before Week 10
      }

      return res.status(200).send(
        MemberView.renderDashboard(
          { user: req.user, myJobs, myApplications, announcements, weather },
          { currentUser: req.user, success: req.query.success, error: req.query.error }
        )
      );
    } catch (error) {
      return next(error);
    }
  }

  static async getProfile(req, res, next) {
    try {
      const freshUser = (await User.findById(req.user.id, { includeJobs: false })) || req.user;
      let resolvedAvatarUrl = freshUser.avatarUrl;
      try {
        const MediaService = require('../services/MediaService');
        resolvedAvatarUrl = MediaService.resolveAvatarUrl(freshUser);
      } catch {
        // Fallback handled in view
      }

      return res.status(200).send(
        MemberView.renderProfile(
          { user: freshUser, resolvedAvatarUrl },
          { currentUser: freshUser, success: req.query.success, error: req.query.error }
        )
      );
    } catch (error) {
      return next(error);
    }
  }

  static async updateProfile(req, res, next) {
    try {
      const { name, department, graduationYear, company, jobTitle, bio, avatarUrl } = req.body || {};
      let finalAvatarUrl = avatarUrl;

      if (avatarUrl && avatarUrl.trim() !== '') {
        try {
          const MediaService = require('../services/MediaService');
          const uploadResult = await MediaService.processAvatar(avatarUrl.trim(), req.user.id);
          finalAvatarUrl = uploadResult.url;
        } catch {
          finalAvatarUrl = avatarUrl.trim();
        }
      }

      await User.update(
        req.user.id,
        {
          name,
          department,
          graduationYear,
          company,
          jobTitle,
          bio,
          avatarUrl: finalAvatarUrl || null
        },
        true
      );

      return res.redirect('/profile?success=' + encodeURIComponent('Profile updated successfully.'));
    } catch (error) {
      if (error.statusCode === 400) {
        return res.redirect('/profile?error=' + encodeURIComponent(error.reason || error.message));
      }
      return next(error);
    }
  }

  static async getMyJobs(req, res, next) {
    try {
      const jobs = await JobPosting.findByUserId(req.user.id);
      return res.status(200).send(
        MemberView.renderMyJobs(
          { user: req.user, jobs },
          { currentUser: req.user, success: req.query.success, error: req.query.error }
        )
      );
    } catch (error) {
      return next(error);
    }
  }

  static async createMyJob(req, res) {
    try {
      await JobPosting.create({
        ...req.body,
        user_id: req.user.id
      });
      return res.redirect('/my-jobs?success=' + encodeURIComponent('Job posting published under your account.'));
    } catch (error) {
      return res.redirect('/my-jobs?error=' + encodeURIComponent(error.reason || error.message));
    }
  }

  static async getMyApplications(req, res, next) {
    try {
      const applications = await Application.findByUser(req.user.id);
      return res.status(200).send(
        MemberView.renderMyApplications(
          { user: req.user, applications },
          { currentUser: req.user, success: req.query.success, error: req.query.error }
        )
      );
    } catch (error) {
      return next(error);
    }
  }
}

module.exports = MemberController;
