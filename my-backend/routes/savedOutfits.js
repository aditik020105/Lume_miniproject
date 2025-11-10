const express = require('express');
const SavedOutfit = require('../models/SavedOutfit');
const Outfit = require('../models/Outfits');
const auth = require('../middleware/auth');

const router = express.Router();

// Save an outfit to user's collection
router.post('/', auth, async (req, res) => {
    

  try {
    const { outfitId, outfit, occasion, imageUrl, userName, profession, notes, tags } = req.body;
    
    // Check if already saved
    const existing = await SavedOutfit.findOne({ 
      user: req.user.id, 
      originalOutfit: outfitId 
    });
    
    if (existing) {
      return res.status(400).json({ message: 'Outfit already saved to your collection' });
    }
    
    const savedOutfit = new SavedOutfit({
      user: req.user.id,
      originalOutfit: outfitId,
      outfitDetails: {
        outfit,
        occasion,
        imageUrl,
        userName,
        profession
      },
      notes: notes || '',
      tags: tags || []
    });
    
    await savedOutfit.save();
    
    // Optionally, increment likes on the original outfit
    if (outfitId) {
      await Outfit.findByIdAndUpdate(outfitId, { $inc: { likes: 1 } });
    }
    
    res.status(201).json(savedOutfit);
  } catch (err) {
    console.error('Error saving outfit:', err);
    res.status(500).json({ message: err.message });
  }
});

// Get all saved outfits for user
router.get('/', auth, async (req, res) => {
  try {
    const savedOutfits = await SavedOutfit.find({ user: req.user.id })
      .sort({ createdAt: -1 });
    res.json(savedOutfits);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get saved outfits by tag
router.get('/by-tag/:tag', auth, async (req, res) => {
  try {
    const { tag } = req.params;
    const savedOutfits = await SavedOutfit.find({ 
      user: req.user.id,
      tags: tag 
    }).sort({ createdAt: -1 });
    res.json(savedOutfits);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update saved outfit (add notes, tags)
router.put('/:id', auth, async (req, res) => {
  try {
    const { notes, tags } = req.body;
    const savedOutfit = await SavedOutfit.findOne({ 
      _id: req.params.id, 
      user: req.user.id 
    });
    
    if (!savedOutfit) {
      return res.status(404).json({ message: 'Saved outfit not found' });
    }
    
    if (notes !== undefined) savedOutfit.notes = notes;
    if (tags !== undefined) savedOutfit.tags = tags;
    
    await savedOutfit.save();
    res.json(savedOutfit);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Remove outfit from collection
router.delete('/:id', auth, async (req, res) => {
  try {
    const savedOutfit = await SavedOutfit.findOne({ 
      _id: req.params.id, 
      user: req.user.id 
    });
    
    if (!savedOutfit) {
      return res.status(404).json({ message: 'Saved outfit not found' });
    }
    
    await savedOutfit.deleteOne();
    res.json({ message: 'Outfit removed from collection' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Check if outfit is already saved
router.get('/check/:outfitId', auth, async (req, res) => {
  try {
    const saved = await SavedOutfit.findOne({ 
      user: req.user.id,
      originalOutfit: req.params.outfitId 
    });
    res.json({ isSaved: !!saved });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;