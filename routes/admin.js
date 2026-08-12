const express = require('express');
const Enquiry = require('../models/Enquiry');
const Project = require('../models/Project');
const Booking = require('../models/Booking');
const Quote   = require('../models/Quote');
const User    = require('../models/User');
const { requireAuth, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// ------------------------------------------------------------------
// GET /api/admin/stats  — dashboard overview counts
// ------------------------------------------------------------------
router.get('/stats', requireAuth, requireAdmin, async (req, res) => {
  try {
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const [
      newEnquiries,
      siteVisits,
      activeProjects,
      pendingQuotes,
      completed,
      revenueAgg,
    ] = await Promise.all([
      Enquiry.countDocuments({ status: 'NEW' }),
      Enquiry.countDocuments({ status: 'SITE VISIT' }),
      Project.countDocuments({ percent: { $gt: 0, $lt: 100 } }),
      Enquiry.countDocuments({ status: 'QUOTED' }),
      Project.countDocuments({ percent: 100 }),
      Quote.aggregate([
        { $match: { status: 'sent', createdAt: { $gte: startOfMonth } } },
        { $group: { _id: null, total: { $sum: '$finalAmount' } } },
      ]),
    ]);

    return res.json({
      newEnquiries,
      siteVisits,
      activeProjects,
      pendingQuotes,
      completed,
      revenue: revenueAgg[0]?.total || 0,
    });
  } catch (err) {
    console.error('Admin stats error:', err);
    return res.status(500).json({ error: 'Could not fetch stats.' });
  }
});

module.exports = router;
