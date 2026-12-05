const router = require('express').Router();
const c = require('../controllers/itemController');
const { wrap } = require('../utils/http');

router.get('/', wrap(c.listPublic));
router.get('/categories', wrap(c.categories)); // must stay above /:id
router.get('/:id', wrap(c.getPublic));

module.exports = router;
