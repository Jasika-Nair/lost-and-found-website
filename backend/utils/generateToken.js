const jwt = require('jsonwebtoken');

const MAX_AGE = 24 * 60 * 60 * 1000;
const cookieOptions = () => ({
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  path: '/',
});

function setAuthCookie(res, user) {
  const token = jwt.sign({ id: String(user._id) }, process.env.JWT_SECRET, { expiresIn: '1d' });
  res.cookie('token', token, { ...cookieOptions(), maxAge: MAX_AGE });
}

const clearAuthCookie = (res) => res.clearCookie('token', cookieOptions());

module.exports = { setAuthCookie, clearAuthCookie };
