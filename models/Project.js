const mongoose = require('mongoose');

const stageSchema = new mongoose.Schema(
  { label: String, done: Boolean, active: Boolean },
  { _id: false }
);

const teamSchema = new mongoose.Schema(
  { role: String, name: String },
  { _id: false }
);

const DEFAULT_STAGES = [
  { label: 'Booking confirmed',  done: false, active: false },
  { label: 'Site inspection',    done: false, active: false },
  { label: 'Surface preparation', done: false, active: false },
  { label: 'Primer',             done: false, active: false },
  { label: 'Painting',           done: false, active: false },
  { label: 'Final inspection',   done: false, active: false },
  { label: 'Completed',          done: false, active: false },
];

const projectSchema = new mongoose.Schema(
  {
    title:        { type: String, required: true },
    address:      { type: String, default: '' },
    customer:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    percent:      { type: Number, default: 0, min: 0, max: 100 },
    stages:       { type: [stageSchema], default: DEFAULT_STAGES },
    team:         { type: [teamSchema], default: [] },
    startDate:    { type: String, default: '' },
    expectedDate: { type: String, default: '' },
    payment: {
      total:   { type: Number, default: 0 },
      advance: { type: Number, default: 0 },
      balance: { type: Number, default: 0 },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Project', projectSchema);
