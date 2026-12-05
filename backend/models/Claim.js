const mongoose = require('mongoose');
const { CLAIM_STATUS } = require('../utils/constants');

const claimSchema = new mongoose.Schema(
  {
    itemId: { type: mongoose.Schema.Types.ObjectId, ref: 'Item', required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    ownershipDescription: { type: String, required: true, maxlength: 1000 },
    uniqueIdentification: { type: String, required: true, maxlength: 1000 },
    contactPhone: { type: String, required: true, maxlength: 20 },
    proofImage: { type: String, default: '' }, // file name inside private_uploads/
    status: { type: String, enum: CLAIM_STATUS, default: 'PENDING' },
    // true while the claim is open; backs the "one active claim per item" index.
    active: { type: Boolean, default: true },
    infoRequest: { type: String, default: '', maxlength: 500 },
    infoResponse: { type: String, default: '', maxlength: 1000 },
    decisionMessage: { type: String, default: '', maxlength: 500 },
    adminNotes: { type: String, default: '', maxlength: 1000, select: false },
    handoverNotes: { type: String, default: '', maxlength: 500, select: false },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    reviewedAt: { type: Date, default: null },
    returnedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

claimSchema.index({ itemId: 1, userId: 1 }, { unique: true, partialFilterExpression: { active: true } });

module.exports = mongoose.model('Claim', claimSchema);
