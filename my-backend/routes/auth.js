const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const router = express.Router();

// Register user
router.post('/register', async (req, res) => {
  const { username, email, password } = req.body;
  if (!email || !password) return res.status(400).json({ message: 'Email and password required' });
  try {
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ message: 'User already exists' });
    
    const hashed = await bcrypt.hash(password, 10);
    const user = new User({ 
      username, 
      email, 
      password: hashed,
      profession: 'Not specified',
      bodyType: 'Not specified',
      stylePreference: 'Not specified',
      favoriteColors: ['Black', 'White', 'Navy']
    });
    await user.save();
    
    const payload = { id: user._id, email: user.email };
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '7d' });
    
    console.log('New user registered:', user.email);
    res.status(201).json({ 
      id: user._id, 
      email: user.email, 
      username: user.username,
      profession: user.profession,
      bodyType: user.bodyType,
      stylePreference: user.stylePreference,
      favoriteColors: user.favoriteColors,
      token 
    });
  } catch (err) {
    console.error('Error in register:', err);
    res.status(500).json({ message: err.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ message: 'Email and password required' });
  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: 'Invalid credentials' });
    
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(400).json({ message: 'Invalid credentials' });
    
    console.log('User logged in:', user.email);
    
    const payload = { id: user._id, email: user.email };
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '7d' });
    
    res.json({ 
      id: user._id, 
      email: user.email, 
      username: user.username,
      profession: user.profession || 'Not specified',
      bodyType: user.bodyType || 'Not specified',
      stylePreference: user.stylePreference || 'Not specified',
      favoriteColors: user.favoriteColors || ['Black', 'White', 'Navy'],
      token 
    });
  } catch (err) {
    console.error('Error in login:', err);
    res.status(500).json({ message: err.message }); 
  }
});

module.exports = router;