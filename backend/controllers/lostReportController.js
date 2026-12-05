const LostReport = require('../models/LostReport');
const Item = require('../models/Item');
const User = require('../models/User');
const validate = require('../utils/validate');
const audit = require('../utils/audit');
const sendEmail = require('../utils/sendEmail');
const { rank, fromLost } = require('../utils/matchItems');
const { HttpError, str, escapeRegex, checkId, findOr404, paged } = require('../utils/http');
const { savePublicImage } = require('../middleware/uploadMiddleware');
const { CATEGORIES, LOST_STATUS } = require('../utils/constants');

exports.create = async (req, res) => {
  const data = validate(req.body, {
    itemName: { label: 'Item name', required: true, max: 100 },
    category: { label: 'Category', required: true, oneOf: CATEGORIES },
    description: { label: 'Description', required: true, max: 1000 },
    colour: { label: 'Colour', max: 40 },
    brand: { label: 'Brand', max: 60 },
    lastSeenLocation: { label: 'Last seen location', required: true, max: 120 },
    lastSeenDate: { label: 'Last seen date', required: true, type: 'date' },
    contactPhone: { label: 'Phone number', required: true, type: 'phone' },
  });
  const report = await LostReport.create({ ...data, userId: req.user._id, image: await savePublicImage(req.file) });
  sendEmail(process.env.CONTACT_EMAIL, 'New lost-item report', `${req.user.name} reported a lost item: ${report.itemName}`);
  res.status(201).json({ report });
};

exports.mine = async (req, res) => {
  const reports = await LostReport.find({ userId: req.user._id }).sort({ createdAt: -1 }).populate('matchedItemId', 'name status');
  res.json({ results: reports });
};

// Owner (or admin) only.
exports.getOne = async (req, res) => {
  checkId(req.params.id, 'Report');
  const report = await findOr404(LostReport.findById(req.params.id), 'Report');
  if (String(report.userId) !== String(req.user._id) && req.user.role !== 'admin') throw new HttpError(403, 'Access denied');
  res.json({ report });
};

exports.cancel = async (req, res) => {
  checkId(req.params.id, 'Report');
  const report = await findOr404(LostReport.findById(req.params.id), 'Report');
  if (String(report.userId) !== String(req.user._id)) throw new HttpError(403, 'Access denied');
  if (!['PENDING', 'MATCH_FOUND'].includes(report.status)) throw new HttpError(409, 'This report can no longer be cancelled');
  report.status = 'CANCELLED';
  await report.save();
  res.json({ report });
};

exports.adminList = async (req, res) => {
  const filter = {};
  if (LOST_STATUS.includes(req.query.status)) filter.status = req.query.status;
  if (str(req.query.search)) {
    const re = new RegExp(escapeRegex(str(req.query.search)), 'i');
    filter.$or = [{ itemName: re }, { lastSeenLocation: re }, { description: re }, { brand: re }];
  }
  res.json(await paged(LostReport, filter, req, {
    populate: [{ path: 'userId', select: 'name email studentId' }, { path: 'matchedItemId', select: 'name status' }],
    select: '+adminNotes',
    limit: 10,
  }));
};

exports.matches = async (req, res) => {
  checkId(req.params.id, 'Report');
  const report = await findOr404(LostReport.findById(req.params.id), 'Report');
  const items = await Item.find({ status: 'AVAILABLE' }).sort({ foundDate: -1 }).limit(500);
  res.json({ matches: rank(fromLost(report), items) });
};

exports.adminUpdate = async (req, res) => {
  checkId(req.params.id, 'Report');
  const report = await findOr404(LostReport.findById(req.params.id).select('+adminNotes'), 'Report');
  if (report.status === 'CANCELLED') throw new HttpError(409, 'The user cancelled this report');

  const { status, adminNotes, userMessage } = validate(req.body, {
    status: { label: 'Status', required: true, oneOf: LOST_STATUS.filter((s) => s !== 'CANCELLED') },
    adminNotes: { label: 'Notes', max: 1000 },
    userMessage: { label: 'Message', max: 500 },
  });
  const matchedItemId = str(req.body.matchedItemId);
  if (matchedItemId) {
    checkId(matchedItemId, 'Item');
    await findOr404(Item.findById(matchedItemId), 'Item');
    report.matchedItemId = matchedItemId;
  }
  if (status === 'MATCH_FOUND' && !report.matchedItemId) throw new HttpError(400, 'Choose the matching item first');
  if (status === 'PENDING' || status === 'REJECTED') report.matchedItemId = null;

  const changed = report.status !== status;
  Object.assign(report, { status, adminNotes, userMessage });
  await report.save();
  await audit(req, 'LOST_REPORT_UPDATED', report._id, `Lost report "${report.itemName}" set to ${status}`);
  if (changed) {
    const owner = await User.findById(report.userId);
    sendEmail(owner?.email, `Update on your lost report: ${report.itemName}`, `Status: ${status.replace(/_/g, ' ')}\n${userMessage}`);
  }
  res.json({ report });
};
