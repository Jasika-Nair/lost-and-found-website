const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');
const { headers, csrf } = require('./middleware/securityMiddleware');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');
const { PUBLIC_DIR } = require('./middleware/uploadMiddleware');
const { CATEGORIES } = require('./utils/constants');

const app = express();
app.disable('x-powered-by');
if (process.env.NODE_ENV === 'production') app.set('trust proxy', 1);

app.use(headers);
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true }));
app.use(express.json({ limit: '100kb' }));
app.use((req, res, next) => {
  req.body = req.body || {};
  next();
});
app.use('/uploads', express.static(PUBLIC_DIR));
app.use('/api', csrf);

app.get('/api/config', (req, res) =>
  res.json({
    categories: CATEGORIES,
    contact: {
      office: process.env.CONTACT_OFFICE || 'College office',
      email: process.env.CONTACT_EMAIL || '',
      phone: process.env.CONTACT_PHONE || '',
      hours: process.env.CONTACT_HOURS || '',
    },
  })
);
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/items', require('./routes/itemRoutes'));
app.use('/api/lost-reports', require('./routes/lostReportRoutes'));
app.use('/api/found-reports', require('./routes/foundReportRoutes'));
app.use('/api/claims', require('./routes/claimRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api', notFound);

// Production: serve the built React app from the same origin.
const dist = path.join(__dirname, '..', 'frontend', 'dist');
if (fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.get('*', (req, res) => res.sendFile(path.join(dist, 'index.html')));
}

app.use(errorHandler);

module.exports = app;
