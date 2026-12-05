const Item = require('../models/Item');
const Claim = require('../models/Claim');
const FoundReport = require('../models/FoundReport');
const LostReport = require('../models/LostReport');
const validate = require('../utils/validate');
const audit = require('../utils/audit');
const { HttpError, str, escapeRegex, checkId, findOr404, paged } = require('../utils/http');
const { savePublicImage } = require('../middleware/uploadMiddleware');
const { CATEGORIES, ITEM_STATUS } = require('../utils/constants');

const PRIVATE = '+storageLocation +privateDetails +createdBy';

const itemRules = {
  name: { label: 'Item name', required: true, max: 100 },
  category: { label: 'Category', required: true, oneOf: CATEGORIES },
  description: { label: 'Description', required: true, max: 1000 },
  colour: { label: 'Colour', max: 40 },
  brand: { label: 'Brand', max: 60 },
  foundLocation: { label: 'Found location', required: true, max: 120 },
  foundDate: { label: 'Found date', required: true, type: 'date' },
  storageLocation: { label: 'Storage location', required: true, max: 120 },
  privateDetails: { label: 'Private details', max: 1000 },
};

function searchFilter(query, fields) {
  const terms = str(query).split(/\s+/).filter(Boolean).slice(0, 6);
  return terms.map((term) => ({ $or: fields.map((f) => ({ [f]: new RegExp(escapeRegex(term), 'i') })) }));
}

exports.listPublic = async (req, res) => {
  const filter = { status: 'AVAILABLE' };
  const and = searchFilter(req.query.search, ['name', 'description', 'category', 'brand', 'colour']);
  if (and.length) filter.$and = and;
  if (CATEGORIES.includes(req.query.category)) filter.category = req.query.category;
  if (str(req.query.location)) filter.foundLocation = new RegExp(escapeRegex(str(req.query.location)), 'i');
  if (str(req.query.colour)) filter.colour = new RegExp(escapeRegex(str(req.query.colour)), 'i');
  const days = parseInt(req.query.days, 10);
  if (days > 0 && days <= 3650) filter.foundDate = { $gte: new Date(Date.now() - days * 86400000) };
  res.json(await paged(Item, filter, req, { sort: { foundDate: -1, createdAt: -1 }, limit: 12 }));
};

exports.categories = async (req, res) => {
  const counts = await Promise.all(CATEGORIES.map((name) => Item.countDocuments({ category: name, status: 'AVAILABLE' })));
  res.json({ categories: CATEGORIES.map((name, i) => ({ name, count: counts[i] })) });
};

exports.getPublic = async (req, res) => {
  checkId(req.params.id, 'Item');
  const item = await Item.findOne({ _id: req.params.id, status: { $ne: 'ARCHIVED' } });
  if (!item) throw new HttpError(404, 'Item not found');
  const similar = await Item.find({ _id: { $ne: item._id }, category: item.category, status: 'AVAILABLE' })
    .sort({ foundDate: -1 })
    .limit(4);
  res.json({ item, similar });
};

exports.adminList = async (req, res) => {
  const filter = {};
  const and = searchFilter(req.query.search, ['name', 'category', 'foundLocation', 'brand']);
  if (and.length) filter.$and = and;
  if (ITEM_STATUS.includes(req.query.status)) filter.status = req.query.status;
  res.json(await paged(Item, filter, req, { select: PRIVATE, limit: 10 }));
};

exports.adminGet = async (req, res) => {
  checkId(req.params.id, 'Item');
  res.json({ item: await findOr404(Item.findById(req.params.id).select(PRIVATE), 'Item') });
};

exports.create = async (req, res) => {
  const data = validate(req.body, itemRules);
  const item = await Item.create({ ...data, image: await savePublicImage(req.file), createdBy: req.user._id });
  await audit(req, 'ITEM_ADDED', item._id, `Added item "${item.name}"`);
  res.status(201).json({ item });
};

exports.update = async (req, res) => {
  checkId(req.params.id, 'Item');
  const item = await findOr404(Item.findById(req.params.id).select(PRIVATE), 'Item');
  Object.assign(item, validate(req.body, itemRules));
  if (req.file) item.image = await savePublicImage(req.file);

  const status = str(req.body.status);
  if (status && status !== item.status) {
    // RETURNED and CLAIM_PENDING are only ever set by the claim workflow.
    if (!['AVAILABLE', 'ARCHIVED'].includes(status)) throw new HttpError(400, 'That status is set by the claim process');
    if (['RETURNED', 'CLAIM_PENDING'].includes(item.status) && status === 'AVAILABLE') {
      throw new HttpError(409, 'This item is returned or reserved for an approved claim');
    }
    if (item.status === 'CLAIM_PENDING') throw new HttpError(409, 'Reject the approved claim before archiving this item');
    item.status = status;
  }
  await item.save();
  await audit(req, 'ITEM_UPDATED', item._id, `Updated item "${item.name}"`);
  res.json({ item });
};

exports.archive = async (req, res) => {
  checkId(req.params.id, 'Item');
  const item = await findOr404(Item.findById(req.params.id), 'Item');
  if (item.status === 'CLAIM_PENDING') throw new HttpError(409, 'Reject the approved claim before archiving this item');
  item.status = 'ARCHIVED';
  await item.save();
  await audit(req, 'ITEM_ARCHIVED', item._id, `Archived item "${item.name}"`);
  res.json({ item });
};

// Permanent delete is only for mistakes: records with any history must be archived.
exports.remove = async (req, res) => {
  checkId(req.params.id, 'Item');
  const item = await findOr404(Item.findById(req.params.id), 'Item');
  const linked = await Promise.all([
    Claim.countDocuments({ itemId: item._id }),
    FoundReport.countDocuments({ itemId: item._id }),
    LostReport.countDocuments({ matchedItemId: item._id }),
  ]);
  if (item.status === 'RETURNED' || linked.some(Boolean)) {
    throw new HttpError(409, 'This item has history. Archive it instead of deleting.');
  }
  await Item.deleteOne({ _id: item._id });
  await audit(req, 'ITEM_DELETED', item._id, `Deleted item "${item.name}"`);
  res.json({ message: 'Item deleted' });
};
