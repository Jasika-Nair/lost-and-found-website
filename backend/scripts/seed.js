// Creates the first admin account, plus sample items with:  npm run seed -- --demo
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('../config/db');
const User = require('../models/User');
const Item = require('../models/Item');

const daysAgo = (n) => new Date(Date.now() - n * 86400000);
const SAMPLE = [
  ['Wireless Headphones', 'Electronics', 'Over-ear wireless headphones.', 'Black', 'JBL', 'College Library', 1],
  ['Leather Wallet', 'Accessories', 'Folding leather wallet. Contents withheld for verification.', 'Brown', '', 'College Canteen', 2],
  ['Steel Water Bottle', 'Bottles', 'Insulated steel bottle.', 'Blue', 'Milton', 'Classroom 204', 3],
  ['Student ID Card', 'Documents', 'College identity card. Name withheld.', 'White', '', 'Main Gate', 4],
  ['Backpack', 'Bags', 'Medium-size backpack.', 'Grey', 'Wildcraft', 'Computer Lab', 6],
  ['Bunch of Keys', 'Keys', 'Keys on a ring with a keychain.', 'Silver', '', 'Parking Area', 9],
  ['Scientific Calculator', 'Electronics', 'Scientific calculator with cover.', 'Black', 'Casio', 'Exam Hall B', 12],
  ['Spiral Notebook', 'Books & Stationery', 'A4 spiral notebook with notes.', 'Red', 'Classmate', 'Seminar Hall', 20],
];

(async () => {
  const { ADMIN_NAME = 'Campus Admin', ADMIN_EMAIL, ADMIN_PASSWORD = '' } = process.env;
  if (!ADMIN_EMAIL || ADMIN_PASSWORD.length < 8) throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD (8+ chars) in .env');
  await connectDB();
  const email = ADMIN_EMAIL.toLowerCase();
  let admin = await User.findOne({ email });
  if (!admin) {
    admin = await User.create({ name: ADMIN_NAME, email, password: await bcrypt.hash(ADMIN_PASSWORD, 12), role: 'admin' });
    console.log('Admin created:', email);
  } else console.log('Account already exists, left unchanged:', email);

  if (process.argv.includes('--demo') && (await Item.countDocuments({})) === 0) {
    for (const [name, category, description, colour, brand, foundLocation, ago] of SAMPLE) {
      await Item.create({ name, category, description, colour, brand, foundLocation, foundDate: daysAgo(ago), storageLocation: 'College Office', createdBy: admin._id });
    }
    console.log(`Added ${SAMPLE.length} sample items`);
  }
  await mongoose.disconnect();
})().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
