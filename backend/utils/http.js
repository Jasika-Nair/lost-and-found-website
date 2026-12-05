const mongoose = require('mongoose');

class HttpError extends Error {
  constructor(status, message, errors) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

// Express 4 does not catch rejected promises by itself.
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// Only accept plain strings from clients (blocks query-operator injection).
const str = (value) => (typeof value === 'string' ? value.trim() : '');

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function checkId(id, label = 'Record') {
  if (!/^[a-f\d]{24}$/i.test(String(id)) || !mongoose.isValidObjectId(id)) {
    throw new HttpError(404, `${label} not found`);
  }
  return id;
}

async function findOr404(query, label) {
  const doc = await query;
  if (!doc) throw new HttpError(404, `${label} not found`);
  return doc;
}

function paginate(req, defaultLimit = 12) {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || defaultLimit, 1), 100);
  return { page, limit, skip: (page - 1) * limit };
}

async function paged(Model, filter, req, { populate = [], select, sort = { createdAt: -1 }, limit: def } = {}) {
  const { page, limit, skip } = paginate(req, def);
  let query = Model.find(filter).sort(sort).skip(skip).limit(limit);
  for (const p of populate) query = query.populate(p);
  if (select) query = query.select(select);
  const [results, total] = await Promise.all([query, Model.countDocuments(filter)]);
  return { results, total, page, pages: Math.max(Math.ceil(total / limit), 1) };
}

module.exports = { HttpError, wrap, str, escapeRegex, checkId, findOr404, paginate, paged };
