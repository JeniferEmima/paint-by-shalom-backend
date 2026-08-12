const mongoose = require('mongoose');

const STAGES = ['NEW', 'CONTACTED', 'SITE VISIT', 'QUOTED', 'BOOKED', 'COMPLETED'];

const enquirySchema = new mongoose.Schema(
  {
    name:      { type: String, required: true },
    phone:     { type: String, default: '' },
    service:   { type: String, default: '' },
    area:      { type: String, default: '' },
    houseType: { type: String, default: '' },
    status:    { type: String, enum: STAGES, default: 'NEW' },
    // Set when the enquiry comes from a registered customer booking
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    booking:  { type: mongoose.Schema.Types.ObjectId, ref: 'Booking' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Enquiry', enquirySchema);
