const mongoose = require('mongoose');
const { CATEGORIES, LOST_STATUS } = require('../utils/constants');

const lostReportSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    itemName: { type: String, required: true, trim: true, maxlength: 100 },
    category: { type: String, required: true, enum: CATEGORIES },
    description: { type: String, required: true, maxlength: 1000 },
    colour: { type: String, default: '', maxlength: 40 },
    brand: { type: String, default: '', maxlength: 60 },
    lastSeenLocation: { type: String, required: true, maxlength: 120 },
    lastSeenDate: { type: Date, required: true },
    contactPhone: { type: String, default: '', maxlength: 20 },
    image: { type: String, default: '' },
    status: { type: String, enum: LOST_STATUS, default: 'PENDING' },
    matchedItemId: { type: mongoose.Schema.Types.ObjectId, ref: 'Item', default: null },
    adminNotes: { type: String, default: '', maxlength: 1000, select: false },
    userMessage: { type: String, default: '', maxlength: 500 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('LostReport', lostReportSchema);
