const bcrypt = require('bcryptjs');
const User = require('../models/User');
const validate = require('../utils/validate');
const { HttpError, str } = require('../utils/http');
const { setAuthCookie, clearAuthCookie } = require('../utils/generateToken');
const { userFromRequest } = require('../middleware/authMiddleware');

const publicUser = (u) => ({ _id: u._id, name: u.name, email: u.email, studentId: u.studentId, role: u.role });

exports.register = async (req, res) => {
  const data = validate(req.body, {
    name: { label: 'Name', required: true, max: 80 },
    email: { label: 'Email', required: true, type: 'email', max: 120 },
    studentId: { label: 'Student ID', required: true, max: 30 },
  });
  const password = typeof req.body.password === 'string' ? req.body.password : '';
  if (password.length < 8 || password.length > 72 || !/[a-z]/i.test(password) || !/\d/.test(password)) {
    throw new HttpError(400, 'Please check the highlighted fields', { password: 'Use 8-72 characters with at least one letter and one number' });
  }
  const email = data.email.toLowerCase();
  if (await User.findOne({ email })) {
    throw new HttpError(409, 'An account with this email already exists');
  }
  // Role is set here, never taken from the request.
  const user = await User.create({ ...data, email, password: await bcrypt.hash(password, 12), role: 'user' });
  setAuthCookie(res, user);
  res.status(201).json({ user: publicUser(user) });
};

exports.login = async (req, res) => {
  const email = str(req.body.email).toLowerCase();
  const password = typeof req.body.password === 'string' ? req.body.password : '';
  const user = email ? await User.findOne({ email }).select('+password') : null;
  if (!user || !(await bcrypt.compare(password, user.password))) throw new HttpError(401, 'Incorrect email or password');
  if (!user.isActive) throw new HttpError(403, 'This account is disabled. Contact the administrator.');
  setAuthCookie(res, user);
  res.json({ user: publicUser(user) });
};

exports.logout = (req, res) => {
  clearAuthCookie(res);
  res.json({ message: 'Logged out' });
};

// Returns { user: null } for guests so the app can start without an error.
exports.me = async (req, res) => {
  const user = await userFromRequest(req);
  res.json({ user: user ? publicUser(user) : null });
};
