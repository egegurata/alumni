/**
 * API Admin Governance Routes — routes/apiAdmin.js
 * Week 09: Protected by requireAuth + requireAdmin
 */

const express = require('express');
const router = express.Router();
const AdminController = require('../controllers/AdminController');
const { requireAuth, requireAdmin } = require('../middleware/authMiddleware');

router.use(requireAuth, requireAdmin);

router.get('/overview', AdminController.apiGetOverview);
router.patch('/users/:id/role', AdminController.apiUpdateUserRole);

module.exports = router;
