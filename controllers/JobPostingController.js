/**
 * JobPostingController (Web / View Layer) — controllers/JobPostingController.js
 * Week 06 & Week 07: Career & Job Postings Web Interface
 */

const JobPosting = require('../models/JobPosting');
const User = require('../models/User');

class JobPostingController {
  static async getAll(req, res, next) {
    try {
      const jobs = await JobPosting.findAll(req.query);
      const users = await User.findAll();
      return res.status(200).render('jobs.html', {
        jobs,
        users,
        success: req.query.success,
        error: req.query.error
      });
    } catch (error) {
      return next(error);
    }
  }

  static async getById(req, res, next) {
    try {
      const job = await JobPosting.findByIdWithUser(req.params.id);
      if (!job) {
        const reason = `No job posting exists with id ${req.params.id}.`;
        res.locals.errorReason = reason;
        return res.status(404).render('404.html', {
          requestedPath: req.originalUrl,
          reason,
          method: req.method
        });
      }
      const Application = require('../models/Application');
      const applications = await Application.findByJob(job.id);
      const users = await User.findAll();
      return res.status(200).render('jobDetail.html', {
        job,
        applications,
        users,
        success: req.query.success,
        error: req.query.error
      });
    } catch (error) {
      return next(error);
    }
  }

  static async getEditForm(req, res, next) {
    try {
      const job = await JobPosting.findById(req.params.id);
      if (!job) {
        const reason = `Cannot open edit form because no job posting exists with id ${req.params.id}.`;
        res.locals.errorReason = reason;
        return res.status(404).render('404.html', {
          requestedPath: req.originalUrl,
          reason,
          method: req.method
        });
      }
      return res.status(200).render('jobEdit.html', { job });
    } catch (error) {
      return next(error);
    }
  }

  static async getByUser(req, res, next) {
    try {
      const userId = req.params.userId || req.params.id;
      const user = await User.findByIdWithApplications(userId);
      if (!user) {
        const reason = `No user exists with id ${userId}.`;
        res.locals.errorReason = reason;
        return res.status(404).render('404.html', {
          requestedPath: req.originalUrl,
          reason,
          method: req.method
        });
      }
      return res.status(200).render('userDetail.html', {
        user,
        success: req.query.success,
        error: req.query.error
      });
    } catch (error) {
      return next(error);
    }
  }

  static async create(req, res) {
    try {
      const payload = { ...req.body };
      if (req.params.userId) {
        payload.user_id = Number(req.params.userId);
      }
      await JobPosting.create(payload);
      if (req.params.userId) {
        return res.redirect(`/users/${req.params.userId}?success=job_created`);
      }
      return res.redirect('/jobs?success=created');
    } catch (error) {
      res.locals.errorReason = error.reason || error.message;
      return res.redirect(`/jobs?error=${encodeURIComponent(error.message)}`);
    }
  }

  static async update(req, res) {
    try {
      const updated = await JobPosting.update(req.params.id, req.body, true);
      if (!updated) {
        const reason = `Cannot update job posting because no record exists with id ${req.params.id}.`;
        res.locals.errorReason = reason;
        return res.status(404).render('404.html', {
          requestedPath: req.originalUrl,
          reason,
          method: req.method
        });
      }
      return res.redirect('/jobs?success=updated');
    } catch (error) {
      res.locals.errorReason = error.reason || error.message;
      return res.redirect(`/jobs?error=${encodeURIComponent(error.message)}`);
    }
  }

  static async delete(req, res, next) {
    try {
      const deleted = await JobPosting.delete(req.params.id);
      if (!deleted) {
        const reason = `Cannot delete job posting because no record exists with id ${req.params.id}.`;
        res.locals.errorReason = reason;
        return res.status(404).render('404.html', {
          requestedPath: req.originalUrl,
          reason,
          method: req.method
        });
      }
      return res.redirect('/jobs?success=deleted');
    } catch (error) {
      return next(error);
    }
  }
}

module.exports = JobPostingController;
