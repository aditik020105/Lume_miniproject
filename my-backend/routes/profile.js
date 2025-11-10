const express = require('express');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();

// Get available options for dropdowns
router.get('/options', (req, res) => {
  const options = {
    bodyTypes: [
      'Not specified',
      'Apple',
      'Pear',
      'Hourglass',
      'Rectangle',
      'Inverted Triangle',
      'Oval'
    ],
    stylePreferences: [
      'Not specified',
      'Casual',
      'Smart Casual',
      'Business Professional',
      'Bohemian',
      'Minimalist',
      'Streetwear',
      'Vintage',
      'Preppy',
      'Sporty',
      'Elegant',
      'Edgy'
    ],
    colors: [
      'Black',
      'White',
      'Gray',
      'Navy',
      'Beige',
      'Brown',
      'Red',
      'Pink',
      'Orange',
      'Yellow',
      'Green',
      'Blue',
      'Purple',
      'Gold',
      'Silver',
      'Burgundy',
      'Olive',
      'Teal',
      'Coral',
      'Lavender'
    ]
  };
  res.json(options);
});

// Get user profile
router.get('/', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (err) {
    console.error('Error fetching profile:', err);
    res.status(500).json({ message: err.message });
  }
});

// Update user profile
router.put('/', auth, async (req, res) => {
  try {
    const { username, profession, bodyType, stylePreference, favoriteColors } = req.body;
    
    const updateData = {};
    if (username !== undefined) updateData.username = username;
    if (profession !== undefined) updateData.profession = profession;
    if (bodyType !== undefined) updateData.bodyType = bodyType;
    if (stylePreference !== undefined) updateData.stylePreference = stylePreference;
    if (favoriteColors !== undefined) updateData.favoriteColors = favoriteColors;

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $set: updateData },
      { new: true, runValidators: true } // Added runValidators to check enum values
    ).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(user);
  } catch (err) {
    console.error('Error updating profile:', err);
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;