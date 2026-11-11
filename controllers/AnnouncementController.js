/**
 * AnnouncementController (Web / View Layer) — controllers/AnnouncementController.js
 * Week 04 Homework & Week 07 Guardian Integration
 */

const Announcement = require('../models/Announcement');

class AnnouncementController {
  static async getAll(req, res, next) {
    try {
      const announcements = await Announcement.findAll();
      return res.status(200).render('announcements.html', {
        announcements,
        success: req.query.success,
        error: req.query.error
      });
    } catch (error) {
      return next(error);
    }
  }

  static async getById(req, res, next) {
    try {
      const announcement = await Announcement.findById(req.params.id);
      if (!announcement) {
        const reason = `No announcement exists with id ${req.params.id}.`;
        res.locals.errorReason = reason;
        return res.status(404).render('404.html', {
          requestedPath: req.originalUrl,
          reason,
          method: req.method
        });
      }
      return res.status(200).render('announcementDetail.html', { announcement });
    } catch (error) {
      return next(error);
    }
  }

  static async getEditForm(req, res, next) {
    try {
      const announcement = await Announcement.findById(req.params.id);
      if (!announcement) {
        const reason = `Cannot open edit form because no announcement exists with id ${req.params.id}.`;
        res.locals.errorReason = reason;
        return res.status(404).render('404.html', {
          requestedPath: req.originalUrl,
          reason,
          method: req.method
        });
      }
      return res.status(200).render('announcementEdit.html', { announcement });
    } catch (error) {
      return next(error);
    }
  }

  static async create(req, res, next) {
    try {
      await Announcement.create(req.body);
      return res.redirect('/announcements?success=created');
    } catch (error) {
      if (error.statusCode === 400) {
        res.locals.errorReason = error.reason || error.message;
        return res.redirect(`/announcements?error=${encodeURIComponent(error.message)}`);
      }
      return next(error);
    }
  }

  static async update(req, res, next) {
    try {
      const updated = await Announcement.update(req.params.id, req.body, true);
      if (!updated) {
        const reason = `Cannot update announcement because no record exists with id ${req.params.id}.`;
        res.locals.errorReason = reason;
        return res.status(404).render('404.html', {
          requestedPath: req.originalUrl,
          reason,
          method: req.method
        });
      }
      return res.redirect('/announcements?success=updated');
    } catch (error) {
      if (error.statusCode === 400) {
        res.locals.errorReason = error.reason || error.message;
        return res.redirect(`/announcements?error=${encodeURIComponent(error.message)}`);
      }
      return next(error);
    }
  }

  static async delete(req, res, next) {
    try {
      const deleted = await Announcement.delete(req.params.id);
      if (!deleted) {
        const reason = `Cannot delete announcement because no record exists with id ${req.params.id}.`;
        res.locals.errorReason = reason;
        return res.status(404).render('404.html', {
          requestedPath: req.originalUrl,
          reason,
          method: req.method
        });
      }
      return res.redirect('/announcements?success=deleted');
    } catch (error) {
      return next(error);
    }
  }
}

module.exports = AnnouncementController;
