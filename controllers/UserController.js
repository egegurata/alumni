/**
 * UserController (Web / View Layer) — controllers/UserController.js
 * Weeks 04, 05, 06, 07
 *
 * Renders HTML views for human users (/users, /users/:id, /users/:id/edit).
 * Week 06 item 8: "A page for one user, with their postings."
 */

const User = require('../models/User');

class UserController {
  static async getAll(req, res, next) {
    try {
      const users = await User.findAll();
      return res.status(200).render('users.html', {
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
      // Includes user's job postings and applications for the profile page (Week 06 item 8)
      const user = await User.findByIdWithApplications(req.params.id);
      if (!user) {
        const reason = `No user profile exists with id ${req.params.id}.`;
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

  static async getEditForm(req, res, next) {
    try {
      const user = await User.findById(req.params.id, { includeJobs: false });
      if (!user) {
        const reason = `Cannot open edit form because no user exists with id ${req.params.id}.`;
        res.locals.errorReason = reason;
        return res.status(404).render('404.html', {
          requestedPath: req.originalUrl,
          reason,
          method: req.method
        });
      }
      return res.status(200).render('userEdit.html', { user });
    } catch (error) {
      return next(error);
    }
  }

  static async create(req, res, next) {
    try {
      await User.create(req.body);
      return res.redirect('/users?success=created');
    } catch (error) {
      if (error.statusCode === 400) {
        res.locals.errorReason = error.reason || error.message;
        return res.status(400).redirect(`/users?error=${encodeURIComponent(error.message)}`);
      }
      if (error.statusCode === 409) {
        res.locals.errorReason = error.reason || error.message;
        return res.status(409).redirect(`/users?error=${encodeURIComponent(error.message)}`);
      }
      return next(error);
    }
  }

  static async update(req, res, next) {
    try {
      const updated = await User.update(req.params.id, req.body, true);
      if (!updated) {
        const reason = `Cannot update user because no record exists with id ${req.params.id}.`;
        res.locals.errorReason = reason;
        return res.status(404).render('404.html', {
          requestedPath: req.originalUrl,
          reason,
          method: req.method
        });
      }
      return res.redirect('/users?success=updated');
    } catch (error) {
      if (error.statusCode === 400 || error.statusCode === 409) {
        res.locals.errorReason = error.reason || error.message;
        return res.redirect(`/users?error=${encodeURIComponent(error.message)}`);
      }
      return next(error);
    }
  }

  static async delete(req, res, next) {
    try {
      const deleted = await User.delete(req.params.id);
      if (!deleted) {
        const reason = `Cannot delete user because no record exists with id ${req.params.id}.`;
        res.locals.errorReason = reason;
        return res.status(404).render('404.html', {
          requestedPath: req.originalUrl,
          reason,
          method: req.method
        });
      }
      return res.redirect('/users?success=deleted');
    } catch (error) {
      return next(error);
    }
  }
}

module.exports = UserController;
