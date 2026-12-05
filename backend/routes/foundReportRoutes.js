const router = require('express').Router();
const c = require('../controllers/foundReportController');
const { protect } = require('../middleware/authMiddleware');
const { upload } = require('../middleware/uploadMiddleware');
const { wrap } = require('../utils/http');

router.use(protect);
router.post('/', upload('image'), wrap(c.create));
router.get('/my', wrap(c.mine));
router.get('/:id', wrap(c.getOne));
router.patch('/:id/cancel', wrap(c.cancel));

module.exports = router;
