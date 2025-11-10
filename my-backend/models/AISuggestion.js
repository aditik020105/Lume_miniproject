const mongoose = require('mongoose');

const aiSuggestionSchema = new mongoose.Schema({
  occasion: { type: String },
  bodyType: { type: String },
  weather: { type: String },
  fashionTrends: { type: String },
  suggestionText: { type: String },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('AISuggestion', aiSuggestionSchema);
