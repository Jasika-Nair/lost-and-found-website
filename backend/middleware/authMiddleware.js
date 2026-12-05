const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { HttpError, wrap } = require('../utils/http');

function readToken(req) {
  const match = (req.headers.cookie || '').match(/(?:^|;\s*)token=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : null;
}

async function userFromRequest(req) {
  const token = readToken(req);
  if (!token) return null;
  try {
    const { id } = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(id);
    return user && user.isActive ? user : null;
  } catch {
    return null;
  }
}

const protect = wrap(async (req, res, next) => {
  req.user = await userFromRequest(req);
  if (!req.user) throw new HttpError(401, 'Please log in to continue');
  next();
});

module.exports = { protect, userFromRequest };
