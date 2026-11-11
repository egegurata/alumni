/**
 * ApiJobPostingController — controllers/ApiJobPostingController.js
 * Week 06 & Week 07: Relational Data, JobPosting Validation Rules & Guardian Error Reasons
 *
 * Handles both:
 * - Nested Route: GET & POST /api/users/:id/jobs ("the jobs of this user", unknown user answers 404 with `reason`)
 * - Direct Route: GET, POST, PUT, PATCH, DELETE /api/jobs (and /api/jobs/:id)
 */

const JobPosting = require('../models/JobPosting');
const User = require('../models/User');

class ApiJobPostingController {
  static async getAll(req, res, next) {
    try {
      const filters = { ...req.query };
      const nestedUserId = req.params.userId !== undefined ? req.params.userId : req.params.id;

      if (nestedUserId !== undefined) {
        const user = await User.findById(nestedUserId, { includeJobs: false });
        if (!user) {
          const reason = `Cannot list job postings because user with id ${nestedUserId} does not exist.`;
          res.locals.errorReason = reason;
          return res.status(404).json({ error: 'User not found', reason });
        }
        filters.user_id = Number(nestedUserId);
      }

      const jobs = await JobPosting.findAll(filters);
      return res.status(200).json(jobs);
    } catch (error) {
      return next(error);
    }
  }

  static async getById(req, res, next) {
    try {
      const jobId = req.params.jobId !== undefined ? req.params.jobId : req.params.id;
      const job = await JobPosting.findByIdWithUser(jobId);

      if (!job) {
        const reason = `No job posting exists with id ${jobId}.`;
        res.locals.errorReason = reason;
        return res.status(404).json({ error: 'Job posting not found', reason });
      }

      const nestedUserId = req.params.userId;
      if (nestedUserId !== undefined && Number(job.user_id) !== Number(nestedUserId)) {
        const reason = `Job posting #${jobId} does not belong to user #${nestedUserId}.`;
        res.locals.errorReason = reason;
        return res.status(404).json({ error: 'Job posting not found for this user', reason });
      }

      return res.status(200).json(job);
    } catch (error) {
      return next(error);
    }
  }

  static async create(req, res, next) {
    try {
      const payload = req.body && typeof req.body === 'object' && !Array.isArray(req.body) ? { ...req.body } : req.body;
      const nestedUserId = req.params.userId !== undefined ? req.params.userId : req.params.id;

      // Week 06: "Nested route. /api/users/:id/jobs means 'the jobs of this user'.
      // The URL, not the body, says whose posting it is."
      if (nestedUserId !== undefined) {
        const user = await User.findById(nestedUserId, { includeJobs: false });
        if (!user) {
          const reason = `Cannot create job posting because user with id ${nestedUserId} does not exist.`;
          res.locals.errorReason = reason;
          return res.status(404).json({ error: 'User not found', reason });
        }
        if (payload && typeof payload === 'object') {
          payload.user_id = Number(nestedUserId);
        }
      }

      const created = await JobPosting.create(payload);
      return res.status(201).json(created);
    } catch (error) {
      if (error.statusCode === 404 || (error.message && error.message.startsWith('USER_NOT_FOUND'))) {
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
      const jobId = req.params.jobId !== undefined ? req.params.jobId : req.params.id;
      const nestedUserId = req.params.userId;

      if (nestedUserId !== undefined) {
        const existing = await JobPosting.findById(jobId);
        if (!existing || Number(existing.user_id) !== Number(nestedUserId)) {
          const reason = `Job posting #${jobId} was not found under user #${nestedUserId}.`;
          res.locals.errorReason = reason;
          return res.status(404).json({ error: 'Job posting not found for this user', reason });
        }
      }

      const updated = await JobPosting.update(jobId, req.body, false);
      if (!updated) {
        const reason = `Cannot update job posting because no record exists with id ${jobId}.`;
        res.locals.errorReason = reason;
        return res.status(404).json({ error: 'Job posting not found', reason });
      }
      return res.status(200).json(updated);
    } catch (error) {
      if (error.statusCode === 400 || (error.message && error.message.startsWith('VALIDATION_ERROR'))) {
        const reason = error.reason || error.message;
        res.locals.errorReason = reason;
        return res.status(400).json({ error: error.message, reason });
      }
      return next(error);
    }
  }

  static async partialUpdate(req, res, next) {
    try {
      const jobId = req.params.jobId !== undefined ? req.params.jobId : req.params.id;
      const nestedUserId = req.params.userId;

      if (nestedUserId !== undefined) {
        const existing = await JobPosting.findById(jobId);
        if (!existing || Number(existing.user_id) !== Number(nestedUserId)) {
          const reason = `Job posting #${jobId} was not found under user #${nestedUserId}.`;
          res.locals.errorReason = reason;
          return res.status(404).json({ error: 'Job posting not found for this user', reason });
        }
      }

      const updated = await JobPosting.update(jobId, req.body, true);
      if (!updated) {
        const reason = `Cannot partially update job posting because no record exists with id ${jobId}.`;
        res.locals.errorReason = reason;
        return res.status(404).json({ error: 'Job posting not found', reason });
      }
      return res.status(200).json(updated);
    } catch (error) {
      if (error.statusCode === 400 || (error.message && error.message.startsWith('VALIDATION_ERROR'))) {
        const reason = error.reason || error.message;
        res.locals.errorReason = reason;
        return res.status(400).json({ error: error.message, reason });
      }
      return next(error);
    }
  }

  static async delete(req, res, next) {
    try {
      const jobId = req.params.jobId !== undefined ? req.params.jobId : req.params.id;
      const nestedUserId = req.params.userId;

      if (nestedUserId !== undefined) {
        const existing = await JobPosting.findById(jobId);
        if (!existing || Number(existing.user_id) !== Number(nestedUserId)) {
          const reason = `Job posting #${jobId} was not found under user #${nestedUserId}.`;
          res.locals.errorReason = reason;
          return res.status(404).json({ error: 'Job posting not found for this user', reason });
        }
      }

      const deleted = await JobPosting.delete(jobId);
      if (!deleted) {
        const reason = `Cannot delete job posting because no record exists with id ${jobId}.`;
        res.locals.errorReason = reason;
        return res.status(404).json({ error: 'Job posting not found', reason });
      }
      return res.status(204).send();
    } catch (error) {
      return next(error);
    }
  }
}

module.exports = ApiJobPostingController;
