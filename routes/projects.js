const express = require('express');
const Project = require('../models/Project');
const { requireAuth, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// ------------------------------------------------------------------
// GET /api/projects/my  — customer sees their own projects
// ------------------------------------------------------------------
router.get('/my', requireAuth, async (req, res) => {
  try {
    const projects = await Project.find({ customer: req.userId }).sort({ createdAt: -1 });
    return res.json({ projects });
  } catch (err) {
    return res.status(500).json({ error: 'Could not fetch your projects.' });
  }
});

// ------------------------------------------------------------------
// GET /api/projects  — admin: all projects
// ------------------------------------------------------------------
router.get('/', requireAuth, requireAdmin, async (req, res) => {
  try {
    const projects = await Project.find()
      .populate('customer', 'name email phone')
      .sort({ createdAt: -1 });
    return res.json({ projects });
  } catch (err) {
    return res.status(500).json({ error: 'Could not fetch projects.' });
  }
});

// ------------------------------------------------------------------
// POST /api/projects  — admin creates a project for a customer
// ------------------------------------------------------------------
router.post('/', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { title, address, customerId, startDate, expectedDate, payment, team } = req.body;
    if (!title || !customerId) {
      return res.status(400).json({ error: 'title and customerId are required.' });
    }
    const project = await Project.create({
      title,
      address,
      customer: customerId,
      startDate,
      expectedDate,
      payment,
      team,
    });
    return res.status(201).json({ project });
  } catch (err) {
    console.error('Create project error:', err);
    return res.status(500).json({ error: 'Could not create project.' });
  }
});

// ------------------------------------------------------------------
// PATCH /api/projects/:id  — admin updates progress / stages
// ------------------------------------------------------------------
router.patch('/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const allowed = ['percent', 'stages', 'team', 'startDate', 'expectedDate', 'payment'];
    const update = {};
    allowed.forEach((k) => { if (req.body[k] !== undefined) update[k] = req.body[k]; });

    const project = await Project.findByIdAndUpdate(req.params.id, { $set: update }, { new: true });
    if (!project) return res.status(404).json({ error: 'Project not found.' });
    return res.json({ project });
  } catch (err) {
    return res.status(500).json({ error: 'Could not update project.' });
  }
});

module.exports = router;
