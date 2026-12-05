const { HttpError } = require('../utils/http');

module.exports = (req, res, next) =>
  req.user?.role === 'admin' ? next() : next(new HttpError(403, 'Administrator access only'));
