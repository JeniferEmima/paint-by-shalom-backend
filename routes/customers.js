const express = require('express');
const User    = require('../models/User');
const Booking = require('../models/Booking');
const Quote   = require('../models/Quote');
const { requireAuth, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// ------------------------------------------------------------------
// GET /api/customers  — admin: all customer accounts with aggregated counts
// ------------------------------------------------------------------
router.get('/', requireAuth, requireAdmin, async (req, res) => {
  try {
    const users = await User.find({ role: 'customer' })
      .select('name email phone createdAt')
      .sort({ createdAt: -1 });

    // Attach booking & quote counts per customer
    const ids = users.map((u) => u._id);
    const [bookingCounts, quoteCounts] = await Promise.all([
      Booking.aggregate([
        { $match: { customer: { $in: ids } } },
        { $group: { _id: '$customer', count: { $sum: 1 } } },
      ]),
      Quote.aggregate([
        { $match: { customer: { $in: ids } } },
        { $group: { _id: '$customer', total: { $sum: '$finalAmount' } } },
      ]),
    ]);

    const bMap = Object.fromEntries(bookingCounts.map((b) => [b._id.toString(), b.count]));
    const qMap = Object.fromEntries(quoteCounts.map((q) => [q._id.toString(), q.total]));

    const customers = users.map((u) => ({
      id:       u._id,
      name:     u.name,
      phone:    u.phone || '—',
      address:  '',   // not stored on User; admins can fill in via enquiry
      projects: bMap[u._id.toString()] || 0,
      quotes:   0,    // quote count not aggregated here to keep it simple
      payments: `₹${(qMap[u._id.toString()] || 0).toLocaleString('en-IN')} quoted`,
    }));

    return res.json({ customers });
  } catch (err) {
    console.error('Customers fetch error:', err);
    return res.status(500).json({ error: 'Could not fetch customers.' });
  }
});

module.exports = router;
