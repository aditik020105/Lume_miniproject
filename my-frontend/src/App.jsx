import { Routes, Route, useLocation } from 'react-router-dom'
import AISuggestions from './Pages/AISuggestions'
import Dashboard from './Pages/Dashboard'
import WardrobeApp from './Pages/WardrobeApp'
import Auth from './Pages/Auth'
import Landing from './Pages/Landing'
import Navigation from './components/Navigation'
import './App.css'
import UserProfile from './components/UserProfile';

function App() {
  const location = useLocation();
  const showNavigation = !['/', '/auth'].includes(location.pathname);

  return (
    <div className="app-root">
      {showNavigation && <Navigation />}
      <div className={`app-content ${showNavigation ? 'with-nav' : ''}`}>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/wardrobe" element={<WardrobeApp />} />
          <Route path="/ai-suggestions" element={<AISuggestions />} />
          <Route path="/profile" element={<UserProfile />} />
        </Routes>
      </div>
    </div>
  )
}

export default App
