const express = require('express');
const Enquiry = require('../models/Enquiry');
const { requireAuth, requireAdmin } = require('../middleware/auth');

const router = express.Router();

const STAGES = ['NEW', 'CONTACTED', 'SITE VISIT', 'QUOTED', 'BOOKED', 'COMPLETED'];

function nextStage(current) {
  const idx = STAGES.indexOf(current);
  if (idx === -1 || idx === STAGES.length - 1) return current;
  return STAGES[idx + 1];
}

// ------------------------------------------------------------------
// GET /api/enquiries  — admin: all enquiries, newest first
// ------------------------------------------------------------------
router.get('/', requireAuth, requireAdmin, async (req, res) => {
  try {
    const enquiries = await Enquiry.find().sort({ createdAt: -1 });
    return res.json({ enquiries });
  } catch (err) {
    return res.status(500).json({ error: 'Could not fetch enquiries.' });
  }
});

// ------------------------------------------------------------------
// PATCH /api/enquiries/:id/advance  — move to next pipeline stage
// ------------------------------------------------------------------
router.patch('/:id/advance', requireAuth, requireAdmin, async (req, res) => {
  try {
    const enquiry = await Enquiry.findById(req.params.id);
    if (!enquiry) return res.status(404).json({ error: 'Enquiry not found.' });

    enquiry.status = nextStage(enquiry.status);
    await enquiry.save();

    return res.json({ enquiry });
  } catch (err) {
    return res.status(500).json({ error: 'Could not update enquiry.' });
  }
});

// ------------------------------------------------------------------
// POST /api/enquiries  — admin can manually create an enquiry
// ------------------------------------------------------------------
router.post('/', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { name, phone, service, area, houseType } = req.body;
    if (!name) return res.status(400).json({ error: 'name is required.' });
    const enquiry = await Enquiry.create({ name, phone, service, area, houseType });
    return res.status(201).json({ enquiry });
  } catch (err) {
    return res.status(500).json({ error: 'Could not create enquiry.' });
  }
});

module.exports = router;
