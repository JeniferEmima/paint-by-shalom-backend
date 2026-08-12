// Usage:
//   ADMIN_SETUP_SECRET must match the value in your .env
//   node scripts/createAdmin.js "Shalom Admin" admin@paintbyshalom.in "StrongPass123" YOUR_ADMIN_SETUP_SECRET
//
// This is a CLI script, not an HTTP endpoint — admin accounts are never
// created through a public API route, so there's no way for a customer-
// facing request to grant itself admin access.

require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

async function main() {
  const [, , name, email, password, providedSecret] = process.argv;

  if (!name || !email || !password || !providedSecret) {
    console.error(
      'Usage: node scripts/createAdmin.js "<name>" "<email>" "<password>" "<ADMIN_SETUP_SECRET>"'
    );
    process.exit(1);
  }

  if (providedSecret !== process.env.ADMIN_SETUP_SECRET) {
    console.error('Incorrect ADMIN_SETUP_SECRET. Refusing to create admin account.');
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGODB_URI);

  const existing = await User.findOne({ email: email.toLowerCase().trim() });
  if (existing) {
    console.error(`A user with email ${email} already exists (role: ${existing.role}).`);
    process.exit(1);
  }

  const admin = new User({ name, email, role: 'admin' });
  await admin.setPassword(password);
  await admin.save();

  console.log(`Admin account created: ${admin.email}`);
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
