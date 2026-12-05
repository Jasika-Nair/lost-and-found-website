const router = require('express').Router();
const admin = require('../controllers/adminController');
const items = require('../controllers/itemController');
const lost = require('../controllers/lostReportController');
const found = require('../controllers/foundReportController');
const claims = require('../controllers/claimController');
const { protect } = require('../middleware/authMiddleware');
const adminOnly = require('../middleware/adminMiddleware');
const { upload } = require('../middleware/uploadMiddleware');
const { wrap } = require('../utils/http');

// Every route below requires a logged-in administrator.
router.use(protect, adminOnly);

router.get('/dashboard', wrap(admin.dashboard));
router.get('/returned-items', wrap(admin.returnedItems));
router.use('/users', require('./userRoutes'));

router.get('/items', wrap(items.adminList));
router.get('/items/:id', wrap(items.adminGet));
router.post('/items', upload('image'), wrap(items.create));
router.put('/items/:id', upload('image'), wrap(items.update));
router.patch('/items/:id/archive', wrap(items.archive));
router.delete('/items/:id', wrap(items.remove));

router.get('/lost-reports', wrap(lost.adminList));
router.get('/lost-reports/:id/matches', wrap(lost.matches));
router.patch('/lost-reports/:id', wrap(lost.adminUpdate));

router.get('/found-reports', wrap(found.adminList));
router.get('/found-reports/:id/duplicates', wrap(found.duplicates));
router.patch('/found-reports/:id/approve', wrap(found.approve));
router.patch('/found-reports/:id/reject', wrap(found.reject));

router.get('/claims', wrap(claims.adminList));
router.get('/claims/:id/proof', wrap(claims.proof));
router.get('/claims/:id/lost-reports', wrap(claims.claimantLostReports));
router.patch('/claims/:id/request-info', wrap(claims.requestInfo));
router.patch('/claims/:id/approve', wrap(claims.approve));
router.patch('/claims/:id/reject', wrap(claims.reject));
router.patch('/claims/:id/complete', wrap(claims.complete));

module.exports = router;
