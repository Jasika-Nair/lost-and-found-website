// Mounted under /api/admin/users (already admin-protected).
const router = require('express').Router();
const c = require('../controllers/userController');
const { wrap } = require('../utils/http');

router.get('/', wrap(c.list));
router.patch('/:id/status', wrap(c.setStatus));

module.exports = router;
