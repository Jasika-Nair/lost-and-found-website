const path = require('path');
const Claim = require('../models/Claim');
const Item = require('../models/Item');
const User = require('../models/User');
const LostReport = require('../models/LostReport');
const validate = require('../utils/validate');
const audit = require('../utils/audit');
const sendEmail = require('../utils/sendEmail');
const { HttpError, str, checkId, findOr404, paged } = require('../utils/http');
const { savePrivateImage, PRIVATE_DIR } = require('../middleware/uploadMiddleware');
const { CLAIM_STATUS } = require('../utils/constants');

const OPEN = ['PENDING', 'ADDITIONAL_INFO_REQUIRED'];

async function notify(claim, subject, body) {
  const user = await User.findById(claim.userId);
  sendEmail(user?.email, subject, body);
}

exports.create = async (req, res) => {
  const itemId = checkId(str(req.body.itemId), 'Item');
  const data = validate(req.body, {
    ownershipDescription: { label: 'Why it is yours', required: true, min: 10, max: 1000 },
    uniqueIdentification: { label: 'Identifying details', required: true, min: 5, max: 1000 },
    contactPhone: { label: 'Phone number', required: true, type: 'phone' },
  });
  const item = await findOr404(Item.findById(itemId), 'Item');
  if (item.status !== 'AVAILABLE') throw new HttpError(409, 'This item can no longer be claimed');
  if (await Claim.findOne({ itemId, userId: req.user._id, active: true })) {
    throw new HttpError(409, 'You already have an active claim for this item');
  }
  const claim = await Claim.create({ ...data, itemId, userId: req.user._id, proofImage: await savePrivateImage(req.file) });
  sendEmail(process.env.CONTACT_EMAIL, 'New ownership claim', `${req.user.name} claimed "${item.name}"`);
  res.status(201).json({ claim: { _id: claim._id, status: claim.status } });
};

exports.mine = async (req, res) => {
  const claims = await Claim.find({ userId: req.user._id })
    .sort({ createdAt: -1 })
    .populate('itemId', 'name category image status foundLocation');
  res.json({ results: claims });
};

async function ownClaim(req) {
  checkId(req.params.id, 'Claim');
  const claim = await findOr404(Claim.findById(req.params.id), 'Claim');
  if (String(claim.userId) !== String(req.user._id)) throw new HttpError(403, 'Access denied');
  return claim;
}

exports.getOne = async (req, res) => res.json({ claim: await ownClaim(req) });

exports.cancel = async (req, res) => {
  const claim = await ownClaim(req);
  if (!OPEN.includes(claim.status)) throw new HttpError(409, 'This claim can no longer be cancelled');
  Object.assign(claim, { status: 'CANCELLED', active: false });
  await claim.save();
  res.json({ claim });
};

exports.respond = async (req, res) => {
  const claim = await ownClaim(req);
  if (claim.status !== 'ADDITIONAL_INFO_REQUIRED') throw new HttpError(409, 'No information was requested');
  const { response } = validate(req.body, { response: { label: 'Your reply', required: true, max: 1000 } });
  claim.infoResponse = response;
  if (req.file) claim.proofImage = await savePrivateImage(req.file);
  claim.status = 'PENDING';
  await claim.save();
  res.json({ claim });
};

exports.adminList = async (req, res) => {
  const filter = {};
  if (CLAIM_STATUS.includes(req.query.status)) filter.status = req.query.status;
  res.json(await paged(Claim, filter, req, {
    populate: [
      { path: 'userId', select: 'name email studentId' },
      { path: 'itemId', select: '+storageLocation +privateDetails' },
    ],
    select: '+adminNotes +handoverNotes',
    limit: 10,
  }));
};

// Ownership proof: reachable only through this admin-protected route.
exports.proof = async (req, res, next) => {
  checkId(req.params.id, 'Claim');
  const claim = await findOr404(Claim.findById(req.params.id), 'Claim');
  if (!claim.proofImage) throw new HttpError(404, 'No proof uploaded');
  res.setHeader('Cache-Control', 'private, no-store');
  res.sendFile(path.join(PRIVATE_DIR, path.basename(claim.proofImage)), (err) => err && next(new HttpError(404, 'Proof file missing')));
};

async function adminClaim(req) {
  checkId(req.params.id, 'Claim');
  return findOr404(Claim.findById(req.params.id).select('+adminNotes +handoverNotes'), 'Claim');
}

function stamp(claim, req) {
  claim.reviewedBy = req.user._id;
  claim.reviewedAt = new Date();
  const notes = str(req.body.adminNotes).slice(0, 1000);
  if (notes) claim.adminNotes = notes;
}

exports.requestInfo = async (req, res) => {
  const claim = await adminClaim(req);
  if (!OPEN.includes(claim.status)) throw new HttpError(409, 'This claim is already decided');
  const { message } = validate(req.body, { message: { label: 'Question', required: true, max: 500 } });
  stamp(claim, req);
  Object.assign(claim, { status: 'ADDITIONAL_INFO_REQUIRED', infoRequest: message, infoResponse: '' });
  await claim.save();
  await audit(req, 'CLAIM_INFO_REQUESTED', claim._id, 'Asked a claimant for more information');
  notify(claim, 'More information needed for your claim', message);
  res.json({ claim });
};

// Approval reserves the item. It is NOT marked returned until handover is confirmed.
exports.approve = async (req, res) => {
  const claim = await adminClaim(req);
  if (!OPEN.includes(claim.status)) throw new HttpError(409, 'This claim is already decided');
  const { message } = validate(req.body, { message: { label: 'Collection instructions', required: true, max: 500 } });
  // Atomic: only one claim per item can win.
  const item = await Item.findOneAndUpdate({ _id: claim.itemId, status: 'AVAILABLE' }, { status: 'CLAIM_PENDING' }, { new: true });
  if (!item) throw new HttpError(409, 'The item is not available (another claim may already be approved)');
  stamp(claim, req);
  Object.assign(claim, { status: 'APPROVED', decisionMessage: message });
  await claim.save();
  await audit(req, 'CLAIM_APPROVED', claim._id, `Approved a claim for "${item.name}"`);
  notify(claim, `Claim approved: ${item.name}`, message);
  res.json({ claim });
};

exports.reject = async (req, res) => {
  const claim = await adminClaim(req);
  if (![...OPEN, 'APPROVED'].includes(claim.status)) throw new HttpError(409, 'This claim is already closed');
  const { message } = validate(req.body, { message: { label: 'Reason', required: true, max: 500 } });
  const wasApproved = claim.status === 'APPROVED';
  stamp(claim, req);
  Object.assign(claim, { status: 'REJECTED', active: false, decisionMessage: message });
  await claim.save();
  if (wasApproved) await Item.updateOne({ _id: claim.itemId, status: 'CLAIM_PENDING' }, { status: 'AVAILABLE' });
  await audit(req, 'CLAIM_REJECTED', claim._id, 'Rejected a claim');
  notify(claim, 'Your claim was not approved', message);
  res.json({ claim });
};

exports.complete = async (req, res) => {
  const claim = await adminClaim(req);
  if (claim.status !== 'APPROVED') throw new HttpError(409, 'Only an approved claim can be handed over');
  const lostReportId = str(req.body.lostReportId);
  let lostReport = null;
  if (lostReportId) {
    checkId(lostReportId, 'Lost report');
    // Must belong to the claimant.
    lostReport = await findOr404(LostReport.findOne({ _id: lostReportId, userId: claim.userId }), 'Lost report');
  }
  const item = await findOr404(Item.findById(claim.itemId), 'Item');

  Object.assign(claim, {
    status: 'COMPLETED',
    active: false,
    returnedAt: new Date(),
    handoverNotes: str(req.body.handoverNotes).slice(0, 500),
  });
  await claim.save();
  item.status = 'RETURNED';
  await item.save();
  await Claim.updateMany(
    { itemId: item._id, status: { $in: OPEN } },
    { status: 'REJECTED', active: false, decisionMessage: 'The item was returned to its verified owner.' }
  );
  if (lostReport) {
    await LostReport.updateOne({ _id: lostReport._id }, { status: 'RESOLVED', matchedItemId: item._id });
  }
  await audit(req, 'HANDOVER_COMPLETED', claim._id, `Handed over "${item.name}"`);
  notify(claim, `Item returned: ${item.name}`, 'The handover has been recorded. Thank you.');
  res.json({ claim });
};

// Open lost reports of this claimant, offered in the handover dialog.
exports.claimantLostReports = async (req, res) => {
  const claim = await adminClaim(req);
  const results = await LostReport.find({ userId: claim.userId, status: { $in: ['PENDING', 'MATCH_FOUND'] } });
  res.json({ results });
};
