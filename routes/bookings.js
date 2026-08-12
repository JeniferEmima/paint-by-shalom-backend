const express = require('express');
const User    = require('../models/User');
const Booking = require('../models/Booking');
const Enquiry = require('../models/Enquiry');
const { requireAuth, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// ------------------------------------------------------------------
// POST /api/bookings
// Customer submits a site-visit booking. We also auto-create an
// Enquiry so the admin panel shows it immediately.
// ------------------------------------------------------------------
router.post('/', requireAuth, async (req, res) => {
  try {
    const { service, date, time, address } = req.body;
    if (!service || !date || !time || !address) {
      return res.status(400).json({ error: 'service, date, time, and address are required.' });
    }

    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ error: 'User not found.' });

    const booking = await Booking.create({
      customer: req.userId,
      service,
      date,
      time,
      address,
    });

    // Auto-create enquiry for admin visibility
    await Enquiry.create({
      name:      user.name,
      phone:     user.phone || '',
      service,
      area:      address,
      houseType: '',
      status:    'NEW',
      customer:  req.userId,
      booking:   booking._id,
    });

    return res.status(201).json({ booking });
  } catch (err) {
    console.error('Booking error:', err);
    return res.status(500).json({ error: 'Could not create booking.' });
  }
});

// ------------------------------------------------------------------
// GET /api/bookings/my  — customer's own bookings
// ------------------------------------------------------------------
router.get('/my', requireAuth, async (req, res) => {
  try {
    const bookings = await Booking.find({ customer: req.userId }).sort({ createdAt: -1 });
    return res.json({ bookings });
  } catch (err) {
    return res.status(500).json({ error: 'Could not fetch bookings.' });
  }
});

// ------------------------------------------------------------------
// GET /api/bookings  — admin: all bookings
// ------------------------------------------------------------------
router.get('/', requireAuth, requireAdmin, async (req, res) => {
  try {
    const bookings = await Booking.find().populate('customer', 'name email phone').sort({ createdAt: -1 });
    return res.json({ bookings });
  } catch (err) {
    return res.status(500).json({ error: 'Could not fetch bookings.' });
  }
});

module.exports = router;
