const FoundReport = require('../models/FoundReport');
const Item = require('../models/Item');
const User = require('../models/User');
const validate = require('../utils/validate');
const audit = require('../utils/audit');
const sendEmail = require('../utils/sendEmail');
const { rank, fromFound } = require('../utils/matchItems');
const { HttpError, str, escapeRegex, checkId, findOr404, paged } = require('../utils/http');
const { savePublicImage } = require('../middleware/uploadMiddleware');
const { CATEGORIES, FOUND_STATUS, POSSESSION } = require('../utils/constants');

exports.create = async (req, res) => {
  const data = validate(req.body, {
    itemName: { label: 'Item name', required: true, max: 100 },
    category: { label: 'Category', required: true, oneOf: CATEGORIES },
    description: { label: 'Description', required: true, max: 1000 },
    colour: { label: 'Colour', max: 40 },
    foundLocation: { label: 'Found location', required: true, max: 120 },
    foundDate: { label: 'Found date', required: true, type: 'date' },
    possessionStatus: { label: 'Option', required: true, oneOf: POSSESSION },
    handoverDetails: { label: 'Handover details', max: 300 },
    contactPhone: { label: 'Phone number', required: true, type: 'phone' },
  });
  if (data.possessionStatus !== 'WITH_FINDER' && !data.handoverDetails) {
    throw new HttpError(400, 'Please check the highlighted fields', { handoverDetails: 'Tell us where the item is now' });
  }
  // Always PENDING: user submissions are never published automatically.
  const report = await FoundReport.create({ ...data, userId: req.user._id, image: await savePublicImage(req.file) });
  sendEmail(process.env.CONTACT_EMAIL, 'New found-item report', `${req.user.name} reported a found item: ${report.itemName}`);
  res.status(201).json({ report });
};

exports.mine = async (req, res) => {
  res.json({ results: await FoundReport.find({ userId: req.user._id }).sort({ createdAt: -1 }) });
};

exports.getOne = async (req, res) => {
  checkId(req.params.id, 'Report');
  const report = await findOr404(FoundReport.findById(req.params.id), 'Report');
  if (String(report.userId) !== String(req.user._id) && req.user.role !== 'admin') throw new HttpError(403, 'Access denied');
  res.json({ report });
};

exports.cancel = async (req, res) => {
  checkId(req.params.id, 'Report');
  const report = await findOr404(FoundReport.findById(req.params.id), 'Report');
  if (String(report.userId) !== String(req.user._id)) throw new HttpError(403, 'Access denied');
  if (report.status !== 'PENDING') throw new HttpError(409, 'Only pending reports can be cancelled');
  report.status = 'CANCELLED';
  await report.save();
  res.json({ report });
};

exports.adminList = async (req, res) => {
  const filter = {};
  if (FOUND_STATUS.includes(req.query.status)) filter.status = req.query.status;
  if (str(req.query.search)) {
    const re = new RegExp(escapeRegex(str(req.query.search)), 'i');
    filter.$or = [{ itemName: re }, { foundLocation: re }, { description: re }];
  }
  res.json(await paged(FoundReport, filter, req, {
    populate: [{ path: 'userId', select: 'name email studentId' }],
    select: '+adminNotes',
    limit: 10,
  }));
};

exports.duplicates = async (req, res) => {
  checkId(req.params.id, 'Report');
  const report = await findOr404(FoundReport.findById(req.params.id), 'Report');
  const items = await Item.find({ status: { $in: ['AVAILABLE', 'CLAIM_PENDING'] } }).limit(500);
  res.json({ matches: rank(fromFound(report), items, 50) });
};

// Approve = publish a new inventory item, or link to one that already exists.
exports.approve = async (req, res) => {
  checkId(req.params.id, 'Report');
  const existingId = str(req.body.existingItemId);
  const adminNotes = str(req.body.adminNotes).slice(0, 1000);
  const storageLocation = str(req.body.storageLocation).slice(0, 120);
  if (existingId) {
    checkId(existingId, 'Item');
    await findOr404(Item.findById(existingId), 'Item');
  } else if (!storageLocation) {
    throw new HttpError(400, 'Please check the highlighted fields', { storageLocation: 'Confirm where the item is stored' });
  }
  // Claim the report first so a double click cannot create two items.
  const report = await FoundReport.findOneAndUpdate(
    { _id: req.params.id, status: 'PENDING' },
    { status: 'APPROVED', adminNotes },
    { new: true }
  );
  if (!report) throw new HttpError(409, 'This report has already been reviewed');

  let itemId = existingId;
  if (!itemId) {
    try {
      const item = await Item.create({
        name: report.itemName,
        category: report.category,
        // Admin can reword the public description to hide identifying details.
        description: str(req.body.publicDescription).slice(0, 1000) || report.description,
        colour: report.colour,
        brand: str(req.body.brand).slice(0, 60),
        image: report.image,
        foundLocation: report.foundLocation,
        foundDate: report.foundDate,
        storageLocation,
        privateDetails: str(req.body.privateDetails).slice(0, 1000),
        createdBy: req.user._id,
      });
      itemId = item._id;
    } catch (err) {
      await FoundReport.updateOne({ _id: report._id }, { status: 'PENDING' });
      throw err;
    }
  }
  report.itemId = itemId;
  await report.save();
  await audit(req, 'FOUND_REPORT_APPROVED', report._id, `Approved found report "${report.itemName}"`);
  const owner = await User.findById(report.userId);
  sendEmail(owner?.email, 'Your found-item report was approved', `Thank you for reporting "${report.itemName}".`);
  res.json({ report });
};

exports.reject = async (req, res) => {
  checkId(req.params.id, 'Report');
  const { reason, adminNotes } = validate(req.body, {
    reason: { label: 'Rejection reason', required: true, max: 500 },
    adminNotes: { label: 'Notes', max: 1000 },
  });
  const report = await FoundReport.findOneAndUpdate(
    { _id: req.params.id, status: 'PENDING' },
    { status: 'REJECTED', rejectionReason: reason, adminNotes },
    { new: true }
  );
  if (!report) throw new HttpError(409, 'This report has already been reviewed');
  await audit(req, 'FOUND_REPORT_REJECTED', report._id, `Rejected found report "${report.itemName}"`);
  const owner = await User.findById(report.userId);
  sendEmail(owner?.email, 'Update on your found-item report', `"${report.itemName}" was not approved: ${reason}`);
  res.json({ report });
};
