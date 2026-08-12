const express = require('express');
const Quote = require('../models/Quote');
const User  = require('../models/User');
const { requireAuth, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// ------------------------------------------------------------------
// POST /api/quotes  — admin creates and sends a quote
// ------------------------------------------------------------------
router.post('/', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { customerName, customerId, lines, discount } = req.body;
    if (!customerName) return res.status(400).json({ error: 'customerName is required.' });

    const total = (lines || []).reduce((s, l) => s + (parseFloat(l.amount) || 0), 0);
    const finalAmount = Math.max(total - (parseFloat(discount) || 0), 0);

    const quote = await Quote.create({
      customerName,
      customer:    customerId || undefined,
      lines:       lines || [],
      discount:    parseFloat(discount) || 0,
      finalAmount,
      status:      'sent',
    });

    return res.status(201).json({ quote });
  } catch (err) {
    console.error('Quote error:', err);
    return res.status(500).json({ error: 'Could not save quote.' });
  }
});

// ------------------------------------------------------------------
// GET /api/quotes  — admin: all quotes
// ------------------------------------------------------------------
router.get('/', requireAuth, requireAdmin, async (req, res) => {
  try {
    const quotes = await Quote.find().sort({ createdAt: -1 });
    return res.json({ quotes });
  } catch (err) {
    return res.status(500).json({ error: 'Could not fetch quotes.' });
  }
});

module.exports = router;
