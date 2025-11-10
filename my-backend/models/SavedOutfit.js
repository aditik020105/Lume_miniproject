const mongoose = require('mongoose');

const savedOutfitSchema = new mongoose.Schema({
  user: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User',
    required: true 
  },
  originalOutfit: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Outfit'
  },
  outfitDetails: {
    outfit: { type: String, required: true },
    occasion: { type: String, required: true },
    imageUrl: { type: String, required: true },
    userName: { type: String },
    profession: { type: String }
  },
  notes: { type: String }, // User can add personal notes
  tags: [{ type: String }], // Custom tags like "favorite", "summer", etc.
  createdAt: { type: Date, default: Date.now }
}, {
  collection: 'SavedOutfit'
});

module.exports = mongoose.model('SavedOutfit', savedOutfitSchema, 'SavedOutfit');