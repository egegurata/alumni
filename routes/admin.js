/**
 * Web Admin Panel Routes — routes/admin.js
 * Week 09 (Governance) & Week 10 (Admin Mail Test Console)
 */

const express = require('express');
const router = express.Router();
const AdminController = require('../controllers/AdminController');
const { requireAuth, requireAdmin } = require('../middleware/authMiddleware');

router.use(requireAuth, requireAdmin);

router.get('/', AdminController.getDashboard);
router.post('/users/:id/role', AdminController.updateUserRole);
router.post('/users/:id/delete', AdminController.deleteUser);
router.post('/jobs/:id/status', AdminController.updateJobStatus);
router.post('/jobs/:id/delete', AdminController.deleteJob);
router.post('/mail-test', AdminController.sendMailTest);

module.exports = router;
