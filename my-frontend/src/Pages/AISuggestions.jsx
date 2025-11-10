import React, { useState } from 'react';
import Navigation from '../components/Navigation';
import './AISuggestions.css';

const AISuggestions = () => {
  const [formData, setFormData] = useState({
    occasion: 'Casual weekend brunch',
    bodyType: 'Pear-shaped',
    weather: 'Sunny and warm, about 25°C',
    fashionTrends: 'Oversized blazers and pastel colors'
  });
  const [suggestion, setSuggestion] = useState('');

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleGetSuggestion = () => {
    setSuggestion('Loading your personalized outfit suggestion...');
    // Simulate API call
    setTimeout(() => {
      setSuggestion(`Based on your preferences for a ${formData.occasion}, we suggest:\n\n• A pastel oversized blazer\n• White fitted tank top\n• High-waisted wide-leg trousers\n• Nude strappy sandals\n• Gold layered necklace\n\nThis outfit flatters your ${formData.bodyType} figure and is perfect for ${formData.weather} weather!`);
    }, 1500);
  };

  return (
    <main className="main-content">
      <div className="header">
        <h1 className="title">AI Outfit Suggestions</h1>
        <p className="subtitle">Let our AI stylist create the perfect outfit for you.</p>
      </div>

      <div className="content-grid">
        {/* Left Panel - Form */}
        <div className="form-panel">
          <h2 className="panel-title">Describe Your Needs</h2>
          
          <div className="form-group">
            <label className="form-label">Occasion</label>
            <input
              type="text"
              name="occasion"
              value={formData.occasion}
              onChange={handleInputChange}
              className="form-input"
              placeholder="e.g., Casual weekend brunch"
            />
          </div>

            <div className="form-group">
              <label className="form-label">Body Type</label>
              <input
                type="text" 
                name="bodyType"
                value={formData.bodyType}
                onChange={handleInputChange}
                className="form-input"
                placeholder="e.g., Pear-shaped"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Weather</label>
              <input
                type="text"
                name="weather"
                value={formData.weather}
                onChange={handleInputChange}
                className="form-input"
                placeholder="e.g., Sunny and warm, about 25°C"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Fashion Trends</label>
              <input
                type="text"
                name="fashionTrends"
                value={formData.fashionTrends}
                onChange={handleInputChange}
                className="form-input"
                placeholder="e.g., Oversized blazers and pastel colors"
              />
            </div>

            <button className="submit-btn" onClick={handleGetSuggestion}>
              Get Suggestion
            </button>
          </div>

          {/* Right Panel - Suggestion Display */}
          <div className="suggestion-panel">
            <h2 className="panel-title">Your AI-Styled Outfit</h2>
            
            <div className="suggestion-display">
              {suggestion ? (
                <p className="suggestion-text">{suggestion}</p>
              ) : (
                <p className="suggestion-placeholder">
                  Your outfit suggestion will appear here.
                </p>
              )}
            </div>
          </div>
        </div>
    </main>
  );
};

export default AISuggestions;