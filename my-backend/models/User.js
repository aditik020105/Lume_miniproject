const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  username: { type: String },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  
  // Profile fields with predefined options
  profession: { type: String, default: 'Not specified' },
  
  bodyType: { 
    type: String, 
    enum: [
      'Not specified',
      'Apple',
      'Pear',
      'Hourglass',
      'Rectangle',
      'Inverted Triangle',
      'Oval'
    ],
    default: 'Not specified' 
  },
  
  stylePreference: { 
    type: String,
    enum: [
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
    default: 'Not specified' 
  },
  
  favoriteColors: [{
    type: String,
    enum: [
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
  }],
  
  createdAt: { type: Date, default: Date.now },
}, {
  collection: 'User'
});

module.exports = mongoose.model('User', userSchema, 'User');