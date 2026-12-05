const AuditLog = require('../models/AuditLog');

module.exports = (req, action, targetId, summary) =>
  AuditLog.create({ adminId: req.user._id, action, targetId, summary });
