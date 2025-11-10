import { useNavigate, useLocation } from 'react-router-dom';
import './Navigation.css';

const Navigation = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const currentPath = location.pathname;

  return (
    <aside className="sidebar">
      <div className="logo" onClick={() => navigate('/')}>
        <div className="logo-icon">L</div>
        <span className="logo-text">Lume</span>
      </div>

      <nav className="nav-menu">
        <button 
          className={`nav-item ${currentPath === '/dashboard' ? 'active' : ''}`}
          onClick={() => navigate('/dashboard')}
        >
          <span className="nav-icon">📊</span>
          Dashboard
        </button>

        <button 
          className={`nav-item ${currentPath === '/wardrobe' ? 'active' : ''}`}
          onClick={() => navigate('/wardrobe')}
        >
          <span className="nav-icon">👗</span>
          Wardrobe
        </button>

        <button 
          className={`nav-item ${currentPath === '/ai-suggestions' ? 'active' : ''}`}
          onClick={() => navigate('/ai-suggestions')}
        >
          <span className="nav-icon">✨</span>
          AI Suggestions
        </button>


      <button 
      className={`nav-item ${currentPath === '/profile' ? 'active' : ''}`}

        onClick={() => navigate('/profile')}
      >
        <span className="profile-icon">👤</span>
        Profile
      </button>
      </nav>
      

      <div className="user-section">
        <button className="user-btn" onClick={() => navigate('/auth')}>
          <span className="avatar">N</span>
          Login / Sign Up
        </button>
      </div>
    </aside>
  );
};
export default Navigation ;
