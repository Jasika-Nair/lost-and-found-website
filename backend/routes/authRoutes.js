const router = require('express').Router();
const c = require('../controllers/authController');
const { rateLimit } = require('../middleware/securityMiddleware');
const { wrap } = require('../utils/http');

const limiter = rateLimit({ max: Number(process.env.AUTH_RATE_LIMIT) || 20 });

router.post('/register', limiter, wrap(c.register));
router.post('/login', limiter, wrap(c.login));
router.post('/logout', c.logout);
router.get('/me', wrap(c.me));

module.exports = router;
