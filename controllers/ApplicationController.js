/**
 * ApplicationController (Web / View Layer) — controllers/ApplicationController.js
 * Week 06 & Week 07: Candidate Applications Web Interface
 */

const Application = require('../models/Application');
const JobPosting = require('../models/JobPosting');
const User = require('../models/User');

class ApplicationController {
  static async getAll(req, res, next) {
    try {
      const applications = await Application.findAll(req.query);
      const users = await User.findAll();
      const jobs = await JobPosting.findAll();
      return res.status(200).render('applications.html', {
        applications,
        users,
        jobs,
        success: req.query.success,
        error: req.query.error
      });
    } catch (error) {
      return next(error);
    }
  }

  static async getById(req, res, next) {
    try {
      const application = await Application.findByIdWithDetails(req.params.id);
      if (!application) {
        const reason = `No application exists with id ${req.params.id}.`;
        res.locals.errorReason = reason;
        return res.status(404).render('404.html', {
          requestedPath: req.originalUrl,
          reason,
          method: req.method
        });
      }
      return res.status(200).render('applicationDetail.html', { application });
    } catch (error) {
      return next(error);
    }
  }

  static async getByUser(req, res, next) {
    try {
      const userId = req.params.userId || req.params.id;
      const user = await User.findById(userId, { includeJobs: true });
      if (!user) {
        const reason = `No user exists with id ${userId}.`;
        res.locals.errorReason = reason;
        return res.status(404).render('404.html', {
          requestedPath: req.originalUrl,
          reason,
          method: req.method
        });
      }
      const applications = await Application.findByUser(userId);
      const users = await User.findAll();
      const jobs = await JobPosting.findAll();
      return res.status(200).render('applications.html', {
        applications,
        users,
        jobs,
        filterUser: user
      });
    } catch (error) {
      return next(error);
    }
  }

  static async getByJob(req, res, next) {
    try {
      const jobId = req.params.jobId || req.params.id;
      const job = await JobPosting.findByIdWithUser(jobId);
      if (!job) {
        const reason = `No job posting exists with id ${jobId}.`;
        res.locals.errorReason = reason;
        return res.status(404).render('404.html', {
          requestedPath: req.originalUrl,
          reason,
          method: req.method
        });
      }
      const applications = await Application.findByJob(jobId);
      const users = await User.findAll();
      const jobs = await JobPosting.findAll();
      return res.status(200).render('applications.html', {
        applications,
        users,
        jobs,
        filterJob: job
      });
    } catch (error) {
      return next(error);
    }
  }

  static async create(req, res, next) {
    try {
      const payload = { ...req.body };
      if (req.params.jobId) payload.job_posting_id = Number(req.params.jobId);
      if (req.params.userId) payload.user_id = Number(req.params.userId);

      await Application.create(payload);
      return res.redirect('/applications?success=created');
    } catch (error) {
      if (error.statusCode === 409) {
        res.locals.errorReason = error.reason || error.message;
        return res.status(409).redirect(`/applications?error=${encodeURIComponent(error.message)}`);
      }
      if (error.statusCode === 404 || error.statusCode === 400) {
        res.locals.errorReason = error.reason || error.message;
        return res.redirect(`/applications?error=${encodeURIComponent(error.message)}`);
      }
      return next(error);
    }
  }

  static async update(req, res, next) {
    try {
      const updated = await Application.update(req.params.id, req.body);
      if (!updated) {
        const reason = `Cannot update application because no record exists with id ${req.params.id}.`;
        res.locals.errorReason = reason;
        return res.status(404).render('404.html', {
          requestedPath: req.originalUrl,
          reason,
          method: req.method
        });
      }
      return res.redirect('/applications?success=updated');
    } catch (error) {
      return next(error);
    }
  }

  static async delete(req, res, next) {
    try {
      const deleted = await Application.delete(req.params.id);
      if (!deleted) {
        const reason = `Cannot delete application because no record exists with id ${req.params.id}.`;
        res.locals.errorReason = reason;
        return res.status(404).render('404.html', {
          requestedPath: req.originalUrl,
          reason,
          method: req.method
        });
      }
      return res.redirect('/applications?success=deleted');
    } catch (error) {
      return next(error);
    }
  }
}

module.exports = ApplicationController;
