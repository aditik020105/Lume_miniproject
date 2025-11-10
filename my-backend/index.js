require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const wardrobeRoutes = require('./routes/wardrobe');
const authRoutes = require('./routes/auth');
const suggestionRoutes = require('./routes/suggestions');
const outfitRoutes = require('./routes/outfits');
const profileRoutes = require('./routes/profile');
const savedOutfitRoutes = require('./routes/savedOutfits');
const app = express();
app.use(cors());
// Simple request logger
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
});
app.use(express.json());
app.use('/uploads', express.static('uploads'));

app.use('/api/wardrobe', wardrobeRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/suggestions', suggestionRoutes);
app.use('/api/outfits', outfitRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/saved-outfits', savedOutfitRoutes);
console.log("✅ SDK SavedOutfit routes loaded at /api/saved-outfits");

// Root route: helpful message for browser requests
app.get('/', (req, res) => {
  res.send('Lume backend is running. Use /api/wardrobe to access the API.');
});

// Health endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Basic error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ message: 'Internal server error' });
});

mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
}).then(() => {
  console.log('MongoDB connected');
  app.listen(process.env.PORT || 5000, () => {
    console.log(`Server running on port ${process.env.PORT || 5000}`);
  });
}).catch((err) => console.error(err));
