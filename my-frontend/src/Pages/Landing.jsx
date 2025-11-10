import { useNavigate } from 'react-router-dom';
import './Landing.css';

const Landing = () => {
  const navigate = useNavigate();

  return (
    <div className="landing-container">
      <nav className="landing-nav">
        <div className="landing-logo">Lume</div>
        <div className="nav-buttons">
          <button onClick={() => navigate('/auth')} className="nav-button">Login</button>
          <button onClick={() => navigate('/auth')} className="nav-button signup">Sign Up</button>
        </div>
      </nav>
      
      <main className="landing-main">
        <div className="hero-section">
          <h1>Welcome to Lume</h1>
          <p>Your Personal AI-Powered Wardrobe Assistant</p>
          <button onClick={() => navigate('/auth')} className="cta-button">
            Get Started
          </button>
        </div>

        <div className="features-section">
          <div className="feature-card">
            <h3>Smart Wardrobe Organization</h3>
            <p>Digitize and organize your clothing collection effortlessly</p>
          </div>
          <div className="feature-card">
            <h3>AI Style Suggestions</h3>
            <p>Get personalized outfit recommendations based on your style</p>
          </div>
          <div className="feature-card">
            <h3>Easy Management</h3>
            <p>Keep track of your outfits and plan your looks ahead</p>
          </div>
        </div>
      </main>

      <footer className="landing-footer">
        <p>&copy; 2025 Lume. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default Landing;