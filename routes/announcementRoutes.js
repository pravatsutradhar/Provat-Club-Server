const express = require('express');
const { getAnnouncements, getAllAnnouncementsAdmin, createAnnouncement, updateAnnouncement, deleteAnnouncement } = require('../controllers/announcementController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

// Public route for all users/dashboards to see active announcements
router.route('/').get(getAnnouncements);

// Admin-specific routes for managing all announcements (protected)
router.route('/admin')
    .get(protect, authorizeRoles('admin'), getAllAnnouncementsAdmin)
    .post(protect, authorizeRoles('admin'), createAnnouncement);

router.route('/admin/:id')
    .put(protect, authorizeRoles('admin'), updateAnnouncement)
    .delete(protect, authorizeRoles('admin'), deleteAnnouncement);

module.exports = router;