const Item = require('../models/Item');
const LostReport = require('../models/LostReport');
const FoundReport = require('../models/FoundReport');
const Claim = require('../models/Claim');
const AuditLog = require('../models/AuditLog');
const { paged } = require('../utils/http');

exports.dashboard = async (req, res) => {
  const [totalItems, availableItems, totalLost, pendingFound, pendingClaims, returnedItems, pendingLost, awaitingHandover] =
    await Promise.all([
      Item.countDocuments({}),
      Item.countDocuments({ status: 'AVAILABLE' }),
      LostReport.countDocuments({}),
      FoundReport.countDocuments({ status: 'PENDING' }),
      Claim.countDocuments({ status: 'PENDING' }),
      Item.countDocuments({ status: 'RETURNED' }),
      LostReport.countDocuments({ status: 'PENDING' }),
      Claim.countDocuments({ status: 'APPROVED' }),
    ]);
  const [recentLost, recentFound, recentClaims, recentItems, activity] = await Promise.all([
    LostReport.find({}).sort({ createdAt: -1 }).limit(5),
    FoundReport.find({}).sort({ createdAt: -1 }).limit(5),
    Claim.find({}).sort({ createdAt: -1 }).limit(5).populate('itemId', 'name').populate('userId', 'name'),
    Item.find({}).sort({ createdAt: -1 }).limit(5),
    AuditLog.find({}).sort({ createdAt: -1 }).limit(8).populate('adminId', 'name'),
  ]);
  res.json({
    stats: { totalItems, availableItems, totalLost, pendingFound, pendingClaims, returnedItems },
    tasks: { pendingFound, pendingClaims, pendingLost, awaitingHandover },
    recentLost, recentFound, recentClaims, recentItems, activity,
  });
};

exports.returnedItems = async (req, res) => {
  res.json(await paged(Claim, { status: 'COMPLETED' }, req, {
    populate: [{ path: 'userId', select: 'name email studentId' }, { path: 'itemId', select: '+storageLocation' }],
    select: '+handoverNotes +adminNotes',
    sort: { returnedAt: -1 },
    limit: 10,
  }));
};
