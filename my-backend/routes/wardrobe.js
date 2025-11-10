const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const WardrobeItem = require('../models/WardrobeItem');
const auth = require('../middleware/auth');

// Create uploads directory if it doesn't exist
const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
} // You'll need to create this middleware
console.log('Upload directory is set to:', uploadDir);


const router = express.Router();


// Multer setup for image uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    if (extname && mimetype) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'));
    }
  }
});

// Create wardrobe item with image
router.post('/',auth, upload.single('image'), async (req, res) => {
  try {
    console.log('Received upload request:', { body: req.body, file: req.file });
    
    if (!req.file) {
      return res.status(400).json({ message: 'Image is required' });
    }

    // Log file details
    console.log('File uploaded:', {
      filename: req.file.filename,
      originalname: req.file.originalname,
      path: req.file.path,
      size: req.file.size
    });

    const imageUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
    const item = new WardrobeItem({
      name: req.body.name || 'Untitled Item',
      category: req.body.category || 'Uncategorized',
      user: req.user.id, // Using userId instead of user
      //imageUrl: imageUrl, // Using imageUrl to match schema
      image:{url:imageUrl}, // added by SDK to match frontend usage,
      //user: 123
    });
    
    console.log('Saving item to database:', item);
    
    const savedItem = await item.save();
    console.log('Item saved successfully:', savedItem);
    
    res.status(201).json(savedItem);
  } catch (err) {
    console.error('Error in upload:', err);
    
    // If there's an error, clean up any uploaded file
    if (req.file) {
      fs.unlink(req.file.path, (unlinkErr) => {
        if (unlinkErr) console.error('Error deleting file:', unlinkErr);
      });
    }
    
    res.status(500).json({ 
      message: 'Upload failed',
      error: err.message,
      details: process.env.NODE_ENV === 'development' ? err.stack : undefined
    });
  }
});

// Get all wardrobe items for user
router.get('/', auth, async (req, res) => {
  try {
    const items = await WardrobeItem.find({ user: req.user.id })
      .sort({ createdAt: -1 }); // Most recent first
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Delete wardrobe item
router.delete('/:id', auth, async (req, res) => {
  try {
    const item = await WardrobeItem.findOne({ _id: req.params.id, user: req.user.id });
    
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }
WardrobeItem.deleteOne({ _id: req.params.id, user: req.user.id });
    // Delete the image file
    if (item.image && item.image.url) {
      const imagePath = path.join(uploadDir, path.basename(item.image.url));
      fs.unlink(imagePath, (err) => {
        if (err) console.error('Error deleting image file:', err);
      });
    }

    await item.deleteOne();
    res.json({ message: 'Item deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Serve uploaded images
router.get('/uploads/:filename', (req, res) => {
  res.sendFile(path.join(uploadDir, req.params.filename));
});

module.exports = router;
