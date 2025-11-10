require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const authRoutes = require('./routes/auth');
const wardrobeRoutes = require('./routes/wardrobe');
const savedOutfitRoutes = require('./routes/savedOutfits');

const app = express();

// Connect to MongoDB
connectDB();

// Middleware
app.use(cors());
app.use(express.json());

// Set up static file serving for uploads
app.use('/uploads', express.static('uploads'));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/wardrobe', wardrobeRoutes);

const PORT = process.env.PORT || 5000;
// SDK DEBUGGING LOGGING
app.use('/api/saved-outfits', savedOutfitRoutes);
console.log('✅ SavedOutfit routes loaded at /api/saved-outfits');
// SDK DEBUGGING LOGGING END


app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});