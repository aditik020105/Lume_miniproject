const mongoose = require('mongoose');

const wardrobeItemSchema = new mongoose.Schema({
  name: { type: String, required: true },
  user: { 
    type: mongoose.Schema.Types.ObjectId, 
    // type: mongoose.Schema.Types., // changed by SDK for testing without auth

    ref: 'User',
    required: true 
  },
  image: {
    url: { type: String, required: true }, // URL or path to the image
    publicId: { type: String }, // If using Cloudinary or similar service
    originalName: { type: String } // Original filename
  },
    imageBase64: { type: String }, 
  category: { type: String, required: true },
  description: { type: String },
  season: { type: String },
  color: { type: String },
  createdAt: { type: Date, default: Date.now }
}, {
  collection: 'WardrobeItem' // Correct collection name
});

module.exports = mongoose.model('WardrobeItem', wardrobeItemSchema, 'WardrobeItem');