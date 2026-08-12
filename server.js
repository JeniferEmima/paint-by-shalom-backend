require('dotenv').config();
const express  = require('express');
const cors     = require('cors');
const mongoose = require('mongoose');

const authRoutes      = require('./routes/auth');
const bookingRoutes   = require('./routes/bookings');
const enquiryRoutes   = require('./routes/enquiries');
const projectRoutes   = require('./routes/projects');
const customerRoutes  = require('./routes/customers');
const adminRoutes     = require('./routes/admin');
const quoteRoutes     = require('./routes/quotes');

const app = express();

app.use(express.json());
app.use(
  cors({
    origin: process.env.CORS_ORIGIN === '*' ? true : process.env.CORS_ORIGIN?.split(','),
  })
);

// Health check
app.get('/health', (req, res) => res.json({ ok: true }));

// Routes
app.use('/api/auth',      authRoutes);
app.use('/api/bookings',  bookingRoutes);
app.use('/api/enquiries', enquiryRoutes);
app.use('/api/projects',  projectRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/admin',     adminRoutes);
app.use('/api/quotes',    quoteRoutes);

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error.' });
});

const PORT = process.env.PORT || 4000;

mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('Connected to MongoDB');
    app.listen(PORT, () => console.log(`Paint by Shalom API listening on port ${PORT}`));
  })
  .catch((err) => {
    console.error('Failed to connect to MongoDB:', err.message);
    process.exit(1);
  });
