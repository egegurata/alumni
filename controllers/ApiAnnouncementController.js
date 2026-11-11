/**
 * ApiAnnouncementController — controllers/ApiAnnouncementController.js
 * Week 04 Homework, Week 05 Database Integration & Week 07 Guardian Error Reasons
 */

const Announcement = require('../models/Announcement');

class ApiAnnouncementController {
  static async getAll(req, res, next) {
    try {
      const announcements = await Announcement.findAll();
      return res.status(200).json(announcements);
    } catch (error) {
      return next(error);
    }
  }

  static async getById(req, res, next) {
    try {
      const announcement = await Announcement.findById(req.params.id);
      if (!announcement) {
        const reason = `No announcement record exists with id ${req.params.id}.`;
        res.locals.errorReason = reason;
        return res.status(404).json({ error: 'Announcement not found', reason });
      }
      return res.status(200).json(announcement);
    } catch (error) {
      return next(error);
    }
  }

  static async create(req, res, next) {
    try {
      const created = await Announcement.create(req.body);
      return res.status(201).json(created);
    } catch (error) {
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
      const updated = await Announcement.update(req.params.id, req.body, false);
      if (!updated) {
        const reason = `Cannot update announcement because no record exists with id ${req.params.id}.`;
        res.locals.errorReason = reason;
        return res.status(404).json({ error: 'Announcement not found', reason });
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
      const updated = await Announcement.update(req.params.id, req.body, true);
      if (!updated) {
        const reason = `Cannot partially update announcement because no record exists with id ${req.params.id}.`;
        res.locals.errorReason = reason;
        return res.status(404).json({ error: 'Announcement not found', reason });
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
      const deleted = await Announcement.delete(req.params.id);
      if (!deleted) {
        const reason = `Cannot delete announcement because no record exists with id ${req.params.id}.`;
        res.locals.errorReason = reason;
        return res.status(404).json({ error: 'Announcement not found', reason });
      }
      return res.status(204).send();
    } catch (error) {
      return next(error);
    }
  }
}

module.exports = ApiAnnouncementController;
