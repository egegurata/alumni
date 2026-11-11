/**
 * ApiApplicationController — controllers/ApiApplicationController.js
 * Week 06 & Week 07: Applications (Many-to-Many Join Table) & Guardian Error Reasons
 *
 * Strict Specifications from Lecture Notes (Week 06 Item 7):
 * - "POST /api/jobs/:id/applications (201, 409 for the second time, 404 for no posting or user)"
 * - "and the two lists of applicants and applications":
 *   1. GET /api/jobs/:id/applications -> list of applicants for a job posting (404 if job unknown)
 *   2. GET /api/users/:id/applications -> list of applications by a user (404 if user unknown)
 */

const Application = require('../models/Application');
const JobPosting = require('../models/JobPosting');
const User = require('../models/User');

class ApiApplicationController {
  static async getAll(req, res, next) {
    try {
      const filters = { ...req.query };
      const nestedUserId = req.params.userId;
      const nestedJobId = req.params.jobId;

      if (nestedUserId !== undefined) {
        const user = await User.findById(nestedUserId, { includeJobs: false });
        if (!user) {
          const reason = `Cannot list applications because user with id ${nestedUserId} does not exist.`;
          res.locals.errorReason = reason;
          return res.status(404).json({ error: 'User not found', reason });
        }
        filters.user_id = Number(nestedUserId);
      }

      if (nestedJobId !== undefined) {
        const job = await JobPosting.findById(nestedJobId);
        if (!job) {
          const reason = `Cannot list applicants because job posting with id ${nestedJobId} does not exist.`;
          res.locals.errorReason = reason;
          return res.status(404).json({ error: 'Job posting not found', reason });
        }
        filters.job_posting_id = Number(nestedJobId);
      }

      const applications = await Application.findAll(filters);
      return res.status(200).json(applications);
    } catch (error) {
      return next(error);
    }
  }

  static async getById(req, res, next) {
    try {
      const appId = req.params.applicationId !== undefined ? req.params.applicationId : req.params.id;
      const application = await Application.findByIdWithDetails(appId);

      if (!application) {
        const reason = `No application record exists with id ${appId}.`;
        res.locals.errorReason = reason;
        return res.status(404).json({ error: 'Application not found', reason });
      }

      if (req.params.userId !== undefined && Number(application.user_id) !== Number(req.params.userId)) {
        const reason = `Application #${appId} does not belong to user #${req.params.userId}.`;
        res.locals.errorReason = reason;
        return res.status(404).json({ error: 'Application not found for this user', reason });
      }

      if (req.params.jobId !== undefined && Number(application.job_posting_id) !== Number(req.params.jobId)) {
        const reason = `Application #${appId} does not belong to job posting #${req.params.jobId}.`;
        res.locals.errorReason = reason;
        return res.status(404).json({ error: 'Application not found for this job posting', reason });
      }

      return res.status(200).json(application);
    } catch (error) {
      return next(error);
    }
  }

  static async create(req, res, next) {
    try {
      const payload = req.body && typeof req.body === 'object' ? { ...req.body } : {};

      if (req.params.userId !== undefined) {
        payload.user_id = Number(req.params.userId);
      }
      if (req.params.jobId !== undefined) {
        payload.job_posting_id = Number(req.params.jobId);
      }

      const created = await Application.create(payload);
      return res.status(201).json(created);
    } catch (error) {
      if (error.statusCode === 409 || (error.message && error.message.startsWith('ALREADY_APPLIED'))) {
        const reason = error.reason || error.message;
        res.locals.errorReason = reason;
        return res.status(409).json({ error: error.message, reason });
      }
      if (error.statusCode === 404 || (error.message && (error.message.startsWith('USER_NOT_FOUND') || error.message.startsWith('JOB_NOT_FOUND')))) {
        const reason = error.reason || error.message;
        res.locals.errorReason = reason;
        return res.status(404).json({ error: error.message, reason });
      }
      if (error.statusCode === 400 || (error.message && error.message.startsWith('VALIDATION_ERROR'))) {
        const reason = error.reason || error.message;
        res.locals.errorReason = reason;
        return res.status(400).json({ error: error.message, reason });
      }
      return next(error);
    }
  }

  static async update(req, res, next) {
    try {
      const appId = req.params.applicationId !== undefined ? req.params.applicationId : req.params.id;
      const updated = await Application.update(appId, req.body);
      if (!updated) {
        const reason = `Cannot update application because no record exists with id ${appId}.`;
        res.locals.errorReason = reason;
        return res.status(404).json({ error: 'Application not found', reason });
      }
      return res.status(200).json(updated);
    } catch (error) {
      return next(error);
    }
  }

  static async partialUpdate(req, res, next) {
    try {
      const appId = req.params.applicationId !== undefined ? req.params.applicationId : req.params.id;
      const updated = await Application.update(appId, req.body);
      if (!updated) {
        const reason = `Cannot partially update application because no record exists with id ${appId}.`;
        res.locals.errorReason = reason;
        return res.status(404).json({ error: 'Application not found', reason });
      }
      return res.status(200).json(updated);
    } catch (error) {
      return next(error);
    }
  }

  static async delete(req, res, next) {
    try {
      const appId = req.params.applicationId !== undefined ? req.params.applicationId : req.params.id;
      const deleted = await Application.delete(appId);
      if (!deleted) {
        const reason = `Cannot delete application because no record exists with id ${appId}.`;
        res.locals.errorReason = reason;
        return res.status(404).json({ error: 'Application not found', reason });
      }
      return res.status(204).send();
    } catch (error) {
      return next(error);
    }
  }
}

module.exports = ApiApplicationController;
