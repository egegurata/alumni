/**
 * User-Specific Authenticated Routes — routes/member.js
 * Week 09 Task 7: /dashboard, /profile, /my-jobs, /my-applications
 */

const express = require('express');
const router = express.Router();
const MemberController = require('../controllers/MemberController');
const { requireAuth } = require('../middleware/authMiddleware');

router.get('/dashboard', requireAuth, MemberController.getDashboard);
router.get('/profile', requireAuth, MemberController.getProfile);
router.post('/profile', requireAuth, MemberController.updateProfile);
router.get('/my-jobs', requireAuth, MemberController.getMyJobs);
router.post('/my-jobs', requireAuth, MemberController.createMyJob);
router.get('/my-applications', requireAuth, MemberController.getMyApplications);

module.exports = router;
