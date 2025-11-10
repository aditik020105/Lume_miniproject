const express = require('express');
const Outfit = require('../models/Outfit');
const auth = require('../middleware/auth');

const router = express.Router();

// Get outfits by profession
router.get('/by-profession/:profession', auth, async (req, res) => {
  try {
    const { profession } = req.params;
    const outfits = await Outfit.find({ 
      profession: profession,
      isPublic: true,
      user: { $ne: req.user.id } // Exclude current user's outfits
    })
      .sort({ likes: -1, createdAt: -1 })
      .limit(10);
    
    res.json(outfits);
  } catch (err) {
    console.error('Error fetching outfits:', err);
    res.status(500).json({ message: err.message });
  }
});

// Get all public outfits
router.get('/', async (req, res) => {
  try {
    const outfits = await Outfit.find({ isPublic: true })
      .sort({ likes: -1, createdAt: -1 })
      .limit(20);
    res.json(outfits);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create new outfit
router.post('/', auth, async (req, res) => {
  try {
    const { outfit, occasion, imageUrl } = req.body;
    const user = await require('../models/User').findById(req.user.id);
    
    const newOutfit = new Outfit({
      user: req.user.id,
      userName: user.username || user.email.split('@')[0],
      profession: user.profession || 'Not specified',
      outfit,
      occasion,
      imageUrl,
      isPublic: true
    });
    
    await newOutfit.save();
    res.status(201).json(newOutfit);
  } catch (err) {
    console.error('Error creating outfit:', err);
    res.status(500).json({ message: err.message });
  }
});

// Like an outfit
router.post('/:id/like', auth, async (req, res) => {
  try {
    const outfit = await Outfit.findById(req.params.id);
    if (!outfit) return res.status(404).json({ message: 'Outfit not found' });
    
    const alreadyLiked = outfit.likedBy.includes(req.user.id);
    
    if (alreadyLiked) {
      outfit.likes -= 1;
      outfit.likedBy = outfit.likedBy.filter(id => id.toString() !== req.user.id);
    } else {
      outfit.likes += 1;
      outfit.likedBy.push(req.user.id);
    }
    
    await outfit.save();
    res.json(outfit);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get user's own outfits
router.get('/my-outfits', auth, async (req, res) => {
  try {
    const outfits = await Outfit.find({ user: req.user.id })
      .sort({ createdAt: -1 });
    res.json(outfits);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;