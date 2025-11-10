const express = require('express');
const AISuggestion = require('../models/AISuggestion');

const router = express.Router();

// Create a saved suggestion (inputs + resulting suggestion text)
router.post('/', async (req, res) => {
  const { occasion, bodyType, weather, fashionTrends, suggestionText } = req.body;
  try {
    const s = new AISuggestion({ occasion, bodyType, weather, fashionTrends, suggestionText });
    await s.save();
    res.status(201).json(s);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// List saved suggestions
router.get('/', async (req, res) => {
  try {
    const items = await AISuggestion.find().sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
