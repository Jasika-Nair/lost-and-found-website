const User = require('../models/User');
const audit = require('../utils/audit');
const { HttpError, str, escapeRegex, checkId, findOr404, paged } = require('../utils/http');

// password has select:false, so it never leaves the database here.
exports.list = async (req, res) => {
  const filter = {};
  if (str(req.query.search)) {
    const re = new RegExp(escapeRegex(str(req.query.search)), 'i');
    filter.$or = [{ name: re }, { email: re }, { studentId: re }];
  }
  res.json(await paged(User, filter, req, { limit: 10 }));
};

exports.setStatus = async (req, res) => {
  checkId(req.params.id, 'User');
  if (typeof req.body.isActive !== 'boolean') throw new HttpError(400, 'isActive must be true or false');
  const user = await findOr404(User.findById(req.params.id), 'User');
  if (user.role === 'admin') throw new HttpError(403, 'Administrator accounts cannot be changed here');
  user.isActive = req.body.isActive;
  await user.save();
  await audit(req, 'USER_STATUS_CHANGED', user._id, `${req.body.isActive ? 'Enabled' : 'Disabled'} account ${user.email}`);
  res.json({ user });
};
