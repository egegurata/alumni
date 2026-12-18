/**
 * AdminController — controllers/AdminController.js
 * Week 09: Role-Protected Admin Panel & Governance Actions
 * Week 10: Admin Mailtrap Test Console & External Service Diagnostics
 */

const User = require('../models/User');
const JobPosting = require('../models/JobPosting');
const Announcement = require('../models/Announcement');
const Application = require('../models/Application');
const AdminView = require('../views/AdminView');
const { readErrorLogs } = require('../middleware/fileLogger');

class AdminController {
  static async getDashboard(req, res, next) {
    try {
      const [users, jobs, announcements, applications] = await Promise.all([
        User.findAll(),
        JobPosting.findAll(),
        Announcement.findAll(),
        Application.findAll()
      ]);

      const rawLogs = readErrorLogs();
      const recentErrorLogs = rawLogs
        ? rawLogs.trim().split(/\r?\n/).slice(-15).join('\n')
        : 'No error log entries recorded yet.';

      let mailStatus = null;
      let recentMails = [];
      let weather = null;
      let mediaStatus = null;

      try {
        const MailService = require('../services/MailService');
        mailStatus = MailService.getStatus();
        recentMails = MailService.getRecentDeliveries();
      } catch {
        // Optional before Week 10
      }

      try {
        const WeatherService = require('../services/WeatherService');
        weather = await WeatherService.getCampusWeather();
      } catch {
        // Optional before Week 10
      }

      try {
        const MediaService = require('../services/MediaService');
        mediaStatus = MediaService.getStatus();
      } catch {
        // Optional before Week 10
      }

      return res.status(200).send(
        AdminView.renderDashboard(
          {
            users,
            jobs,
            announcements,
            applications,
            recentErrorLogs,
            mailStatus,
            recentMails,
            weather,
            mediaStatus
          },
          {
            currentUser: req.user,
            success: req.query.success,
            error: req.query.error
          }
        )
      );
    } catch (error) {
      return next(error);
    }
  }

  static async updateUserRole(req, res, next) {
    try {
      const targetId = Number(req.params.id);
      const { role } = req.body || {};

      const updated = await User.setRole(targetId, role);
      if (!updated) {
        return res.redirect('/admin?error=' + encodeURIComponent(`User #${targetId} not found.`));
      }

      return res.redirect('/admin?success=' + encodeURIComponent(`Updated ${updated.name}'s role to '${updated.role}'.`));
    } catch (error) {
      if (error.statusCode === 400) {
        return res.redirect('/admin?error=' + encodeURIComponent(error.reason || error.message));
      }
      return next(error);
    }
  }

  static async deleteUser(req, res, next) {
    try {
      const targetId = Number(req.params.id);
      if (req.user && req.user.id === targetId) {
        return res.redirect('/admin?error=' + encodeURIComponent('You cannot delete your own active admin account.'));
      }
      await User.delete(targetId);
      return res.redirect('/admin?success=' + encodeURIComponent(`Deleted user #${targetId}.`));
    } catch (error) {
      return next(error);
    }
  }

  static async updateJobStatus(req, res, next) {
    try {
      const jobId = Number(req.params.id);
      const status = req.body && req.body.status ? req.body.status : 'Active';
      await JobPosting.update(jobId, { status }, true);
      return res.redirect('/admin?success=' + encodeURIComponent(`Job #${jobId} status updated to ${status}.`));
    } catch (error) {
      return next(error);
    }
  }

  static async deleteJob(req, res, next) {
    try {
      const jobId = Number(req.params.id);
      await JobPosting.delete(jobId);
      return res.redirect('/admin?success=' + encodeURIComponent(`Job posting #${jobId} deleted.`));
    } catch (error) {
      return next(error);
    }
  }

  /**
   * Week 10 Task 4: Admin Panel Mail Test (`AdminController -> MailService -> MailtrapProvider`)
   */
  static async sendMailTest(req, res, next) {
    try {
      const MailService = require('../services/MailService');
      const { to, subject, message } = req.body || {};
      const delivery = await MailService.sendAdminTestEmail({
        to,
        subject,
        message,
        triggeredBy: req.user ? req.user.email : 'Admin'
      });

      return res.redirect(
        '/admin?success=' +
          encodeURIComponent(`Test email dispatched to ${delivery.to} via ${delivery.mode} (ID: ${delivery.messageId}).`)
      );
    } catch (error) {
      if (error.statusCode === 400) {
        return res.redirect('/admin?error=' + encodeURIComponent(error.reason || error.message));
      }
      return next(error);
    }
  }

  static async apiSendMailTest(req, res, next) {
    try {
      const MailService = require('../services/MailService');
      const { to, subject, message } = req.body || {};
      const delivery = await MailService.sendAdminTestEmail({
        to,
        subject,
        message,
        triggeredBy: req.user ? req.user.email : 'Admin'
      });
      return res.status(200).json({
        message: 'Mailtrap diagnostic email dispatched',
        flow: 'AdminController -> MailService -> MailtrapProvider',
        delivery
      });
    } catch (error) {
      if (error.statusCode === 400) {
        const reason = error.reason || error.message;
        res.locals.errorReason = reason;
        return res.status(400).json({ error: error.message, reason });
      }
      return next(error);
    }
  }

  // API endpoints for Admin Governance
  static async apiGetOverview(req, res, next) {
    try {
      const [users, jobs, announcements, applications] = await Promise.all([
        User.findAll(),
        JobPosting.findAll(),
        Announcement.findAll(),
        Application.findAll()
      ]);

      return res.status(200).json({
        counts: {
          users: users.length,
          admins: users.filter(u => u.role === 'admin').length,
          alumni: users.filter(u => u.isAlumni).length,
          jobs: jobs.length,
          announcements: announcements.length,
          applications: applications.length
        },
        users
      });
    } catch (error) {
      return next(error);
    }
  }

  static async apiUpdateUserRole(req, res, next) {
    try {
      const updated = await User.setRole(req.params.id, req.body && req.body.role);
      if (!updated) {
        const reason = `User with id ${req.params.id} not found.`;
        res.locals.errorReason = reason;
        return res.status(404).json({ error: 'User not found', reason });
      }
      return res.status(200).json(updated);
    } catch (error) {
      if (error.statusCode === 400) {
        const reason = error.reason || error.message;
        res.locals.errorReason = reason;
        return res.status(400).json({ error: error.message, reason });
      }
      return next(error);
    }
  }
}

module.exports = AdminController;
