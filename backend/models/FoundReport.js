const mongoose = require('mongoose');
const { CATEGORIES, FOUND_STATUS, POSSESSION } = require('../utils/constants');

const foundReportSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    itemName: { type: String, required: true, trim: true, maxlength: 100 },
    category: { type: String, required: true, enum: CATEGORIES },
    description: { type: String, required: true, maxlength: 1000 },
    colour: { type: String, default: '', maxlength: 40 },
    foundLocation: { type: String, required: true, maxlength: 120 },
    foundDate: { type: Date, required: true },
    image: { type: String, default: '' },
    possessionStatus: { type: String, required: true, enum: POSSESSION },
    handoverDetails: { type: String, default: '', maxlength: 300 },
    contactPhone: { type: String, default: '', maxlength: 20 },
    status: { type: String, enum: FOUND_STATUS, default: 'PENDING' },
    adminNotes: { type: String, default: '', maxlength: 1000, select: false },
    rejectionReason: { type: String, default: '', maxlength: 500 },
    itemId: { type: mongoose.Schema.Types.ObjectId, ref: 'Item', default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model('FoundReport', foundReportSchema);
