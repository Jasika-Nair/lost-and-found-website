const mongoose = require('mongoose');
const { CATEGORIES, ITEM_STATUS } = require('../utils/constants');

const itemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    category: { type: String, required: true, enum: CATEGORIES },
    description: { type: String, required: true, maxlength: 1000 },
    colour: { type: String, default: '', maxlength: 40 },
    brand: { type: String, default: '', maxlength: 60 },
    image: { type: String, default: '' },
    foundLocation: { type: String, required: true, maxlength: 120 },
    foundDate: { type: Date, required: true },
    // Private fields: never returned unless an admin query asks for them.
    storageLocation: { type: String, default: '', maxlength: 120, select: false },
    privateDetails: { type: String, default: '', maxlength: 1000, select: false },
    status: { type: String, enum: ITEM_STATUS, default: 'AVAILABLE' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', select: false },
  },
  { timestamps: true }
);

itemSchema.index({ status: 1, foundDate: -1 });

module.exports = mongoose.model('Item', itemSchema);
