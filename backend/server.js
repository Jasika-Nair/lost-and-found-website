require('dotenv').config();
const connectDB = require('./config/db');

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 16 || !process.env.MONGO_URI) {
  console.error('Set MONGO_URI and a JWT_SECRET (16+ characters) in backend/.env. See .env.example.');
  process.exit(1);
}

const app = require('./app');
const port = process.env.PORT || 5000;

connectDB()
  .then(() => app.listen(port, () => console.log(`API running on http://localhost:${port}`)))
  .catch((err) => {
    console.error('Could not connect to MongoDB:', err.message);
    process.exit(1);
  });
