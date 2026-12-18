/**
 * API Admin Governance Routes — routes/apiAdmin.js
 * Week 09 (Governance) & Week 10 (Admin Mailtrap Test API)
 */

const express = require('express');
const router = express.Router();
const AdminController = require('../controllers/AdminController');
const { requireAuth, requireAdmin } = require('../middleware/authMiddleware');

router.use(requireAuth, requireAdmin);

router.get('/overview', AdminController.apiGetOverview);
router.patch('/users/:id/role', AdminController.apiUpdateUserRole);
router.post('/mail-test', AdminController.apiSendMailTest);

module.exports = router;
