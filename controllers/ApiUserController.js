/**
 * ApiUserController — controllers/ApiUserController.js
 * Weeks 03, 04, 05, 06, 07
 *
 * Strict Specifications from Lecture Notes:
 * - GET /api/users -> 200 OK with full array of users
 * - GET /api/users/:id -> 200 OK with user object INCLUDING `jobs` array (via LEFT JOIN), or 404 Not Found with `reason`
 * - POST /api/users -> 201 Created with the created user, 400 if email missing/invalid, 409 if duplicate email
 * - PUT /api/users/:id -> 200 OK (full replacement), 400 if invalid, 404 if unknown id, 409 if duplicate email
 * - PATCH /api/users/:id -> 200 OK (partial update), 400 if invalid, 404 if unknown id, 409 if duplicate email
 * - DELETE /api/users/:id -> 204 No Content with NO body (or 404 Not Found with `reason` if unknown id)
 * - Unexpected 5xx errors are forwarded via `next(error)` to the 5xx Guardian Middleware.
 */

const User = require('../models/User');

class ApiUserController {
  static async getAll(req, res, next) {
    try {
      const users = await User.findAll();
      return res.status(200).json(users);
    } catch (error) {
      return next(error);
    }
  }

  static async getById(req, res, next) {
    try {
      const numericId = Number(req.params.id);
      if (isNaN(numericId)) {
        const reason = `User ID '${req.params.id}' must be a valid positive integer.`;
        res.locals.errorReason = reason;
        return res.status(404).json({ error: 'User not found', reason });
      }

      // Week 06: "GET /api/users/1 answers the user with a jobs array inside — one answer, two tables."
      const user = await User.findById(numericId, { includeJobs: true });
      if (!user) {
        const reason = `No user record exists with id ${numericId}.`;
        res.locals.errorReason = reason;
        return res.status(404).json({ error: 'User not found', reason });
      }
      return res.status(200).json(user);
    } catch (error) {
      return next(error);
    }
  }

  static async create(req, res, next) {
    try {
      const createdUser = await User.create(req.body);
      return res.status(201).json(createdUser);
    } catch (error) {
      if (error.statusCode === 400 || (error.message && error.message.startsWith('VALIDATION_ERROR'))) {
        const reason = error.reason || error.message;
        res.locals.errorReason = reason;
        return res.status(400).json({ error: error.message, reason });
      }
      if (error.statusCode === 409 || (error.message && error.message.startsWith('CONFLICT_ERROR'))) {
        const reason = error.reason || error.message;
        res.locals.errorReason = reason;
        return res.status(409).json({ error: error.message, reason });
      }
      return next(error);
    }
  }

  static async update(req, res, next) {
    try {
      const numericId = Number(req.params.id);
      if (isNaN(numericId)) {
        const reason = `User ID '${req.params.id}' must be a valid positive integer.`;
        res.locals.errorReason = reason;
        return res.status(404).json({ error: 'User not found', reason });
      }

      const updatedUser = await User.update(numericId, req.body, false);
      if (!updatedUser) {
        const reason = `Cannot update user because no user record exists with id ${numericId}.`;
        res.locals.errorReason = reason;
        return res.status(404).json({ error: 'User not found', reason });
      }
      return res.status(200).json(updatedUser);
    } catch (error) {
      if (error.statusCode === 400 || (error.message && error.message.startsWith('VALIDATION_ERROR'))) {
        const reason = error.reason || error.message;
        res.locals.errorReason = reason;
        return res.status(400).json({ error: error.message, reason });
      }
      if (error.statusCode === 409 || (error.message && error.message.startsWith('CONFLICT_ERROR'))) {
        const reason = error.reason || error.message;
        res.locals.errorReason = reason;
        return res.status(409).json({ error: error.message, reason });
      }
      return next(error);
    }
  }

  static async partialUpdate(req, res, next) {
    try {
      const numericId = Number(req.params.id);
      if (isNaN(numericId)) {
        const reason = `User ID '${req.params.id}' must be a valid positive integer.`;
        res.locals.errorReason = reason;
        return res.status(404).json({ error: 'User not found', reason });
      }

      const updatedUser = await User.update(numericId, req.body, true);
      if (!updatedUser) {
        const reason = `Cannot partially update user because no user record exists with id ${numericId}.`;
        res.locals.errorReason = reason;
        return res.status(404).json({ error: 'User not found', reason });
      }
      return res.status(200).json(updatedUser);
    } catch (error) {
      if (error.statusCode === 400 || (error.message && error.message.startsWith('VALIDATION_ERROR'))) {
        const reason = error.reason || error.message;
        res.locals.errorReason = reason;
        return res.status(400).json({ error: error.message, reason });
      }
      if (error.statusCode === 409 || (error.message && error.message.startsWith('CONFLICT_ERROR'))) {
        const reason = error.reason || error.message;
        res.locals.errorReason = reason;
        return res.status(409).json({ error: error.message, reason });
      }
      return next(error);
    }
  }

  static async delete(req, res, next) {
    try {
      const numericId = Number(req.params.id);
      if (isNaN(numericId)) {
        const reason = `User ID '${req.params.id}' must be a valid positive integer.`;
        res.locals.errorReason = reason;
        return res.status(404).json({ error: 'User not found', reason });
      }

      const deletedUser = await User.delete(numericId);
      if (!deletedUser) {
        const reason = `Cannot delete user because no user record exists with id ${numericId}.`;
        res.locals.errorReason = reason;
        return res.status(404).json({ error: 'User not found', reason });
      }

      // Week 03 Rule: "DELETE /api/users/:id answers 204 with no body; unknown id -> 404."
      return res.status(204).send();
    } catch (error) {
      if (error.statusCode === 409) {
        const reason = error.reason || error.message;
        res.locals.errorReason = reason;
        return res.status(409).json({ error: error.message, reason });
      }
      return next(error);
    }
  }
}

module.exports = ApiUserController;
