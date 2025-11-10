import { useState, useEffect } from 'react';

const SavedCollectionPage = () => {
  const [user, setUser] = useState(null);
  const [savedOutfits, setSavedOutfits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterTag, setFilterTag] = useState('all');

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        const userData = JSON.parse(storedUser);
        setUser(userData);
        fetchSavedOutfits(userData.token);
      } catch (error) {
        console.error('Error loading user:', error);
      }
    }
  }, []);

  const fetchSavedOutfits = async (token) => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:5000/api/saved-outfits', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setSavedOutfits(data);
      }
    } catch (error) {
      console.error('Error fetching saved outfits:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveOutfit = async (savedOutfitId) => {
    if (!confirm('Remove this outfit from your collection?')) return;
    
    try {
      const response = await fetch(`http://localhost:5000/api/saved-outfits/${savedOutfitId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${user?.token}` }
      });

      if (response.ok) {
        setSavedOutfits(prev => prev.filter(o => o._id !== savedOutfitId));
        alert('✅ Outfit removed from collection');
      }
    } catch (error) {
      console.error('Error removing outfit:', error);
      alert('Error removing outfit');
    }
  };

  const handleAddNote = async (savedOutfitId, currentNotes) => {
    const newNote = prompt('Add a note about this outfit:', currentNotes || '');
    if (newNote === null) return;

    try {
      const response = await fetch(`http://localhost:5000/api/saved-outfits/${savedOutfitId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user?.token}`
        },
        body: JSON.stringify({ notes: newNote })
      });

      if (response.ok) {
        setSavedOutfits(prev => prev.map(o => 
          o._id === savedOutfitId ? { ...o, notes: newNote } : o
        ));
        alert('✅ Note saved');
      }
    } catch (error) {
      console.error('Error saving note:', error);
    }
  };

  const filteredOutfits = filterTag === 'all' 
    ? savedOutfits 
    : savedOutfits.filter(o => o.tags?.includes(filterTag));

  const allTags = [...new Set(savedOutfits.flatMap(o => o.tags || []))];

  if (!user) {
    return (
      <div style={styles.container}>
        <div style={styles.loginPrompt}>
          <h2 style={styles.loginTitle}>Please Log In</h2>
          <button style={styles.loginBtn} onClick={() => window.location.href = '/auth'}>Go to Login</button>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <aside style={styles.sidebar}>
        <div style={styles.logo}>
          <div style={styles.logoIcon}>L</div>
          <span style={styles.logoText}>Lume</span>
        </div>
        <nav style={styles.navMenu}>
          <button style={styles.navItem} onClick={() => window.location.href = '/dashboard'}>
            <span style={styles.navIcon}>📊</span>Dashboard
          </button>
          <button style={styles.navItem} onClick={() => window.location.href = '/wardrobe'}>
            <span style={styles.navIcon}>👗</span>Wardrobe
          </button>
          <button style={styles.navItem} onClick={() => window.location.href = '/ai-suggestions'}>
            <span style={styles.navIcon}>✨</span>AI Suggestions
          </button>
          <button style={{...styles.navItem, ...styles.navItemActive}}>
            <span style={styles.navIcon}>💾</span>Saved Collection
          </button>
          <button style={styles.navItem} onClick={() => window.location.href = '/profile'}>
            <span style={styles.navIcon}>👤</span>Profile
          </button>
        </nav>
        <div style={styles.userSection}>
          <button style={styles.userBtn}>
            <span style={styles.avatar}>{(user.username || user.email || 'U').charAt(0).toUpperCase()}</span>
            {user.username || user.email}
          </button>
        </div>
      </aside>

      <main style={styles.mainContent}>
        <div style={styles.header}>
          <h1 style={styles.title}>My Saved Collection</h1>
          <p style={styles.subtitle}>Your curated outfit inspiration ({savedOutfits.length} outfits saved)</p>
        </div>

        {allTags.length > 0 && (
          <div style={styles.filterBar}>
            <button 
              style={{...styles.filterBtn, ...(filterTag === 'all' ? styles.filterBtnActive : {})}}
              onClick={() => setFilterTag('all')}
            >
              All ({savedOutfits.length})
            </button>
            {allTags.map(tag => (
              <button 
                key={tag}
                style={{...styles.filterBtn, ...(filterTag === tag ? styles.filterBtnActive : {})}}
                onClick={() => setFilterTag(tag)}
              >
                {tag} ({savedOutfits.filter(o => o.tags?.includes(tag)).length})
              </button>
            ))}
          </div>
        )}

        {loading ? (
          <div style={styles.loadingContainer}>
            <div style={styles.spinner}></div>
            <p>Loading your collection...</p>
          </div>
        ) : filteredOutfits.length === 0 ? (
          <div style={styles.emptyState}>
            <div style={styles.emptyIcon}>👔</div>
            <h2 style={styles.emptyTitle}>No outfits saved yet</h2>
            <p style={styles.emptyText}>
              {filterTag === 'all' 
                ? "Start exploring outfit inspiration and save your favorites here!"
                : `No outfits with tag "${filterTag}"`}
            </p>
            <button style={styles.exploreBtn} onClick={() => window.location.href = '/profile'}>
              Explore Outfits
            </button>
          </div>
        ) : (
          <div style={styles.outfitsGrid}>
            {filteredOutfits.map(saved => (
              <div key={saved._id} style={styles.outfitCard}>
                <div style={styles.imageContainer}>
                  <img 
                    src={saved.outfitDetails.imageUrl} 
                    alt={saved.outfitDetails.outfit} 
                    style={styles.outfitImage}
                  />
                  <div style={styles.imageOverlay}>
                    <button 
                      style={styles.removeIconBtn}
                      onClick={() => handleRemoveOutfit(saved._id)}
                      title="Remove from collection"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
                
                <div style={styles.cardContent}>
                  <h3 style={styles.outfitTitle}>{saved.outfitDetails.outfit}</h3>
                  <span style={styles.occasionBadge}>{saved.outfitDetails.occasion}</span>
                  
                  <div style={styles.authorInfo}>
                    <div style={styles.smallAvatar}>
                      {saved.outfitDetails.userName?.charAt(0) || 'U'}
                    </div>
                    <div>
                      <p style={styles.authorName}>{saved.outfitDetails.userName}</p>
                      <p style={styles.authorProfession}>{saved.outfitDetails.profession}</p>
                    </div>
                  </div>

                  {saved.notes && (
                    <div style={styles.notesBox}>
                      <p style={styles.notesLabel}>📝 My Notes:</p>
                      <p style={styles.notesText}>{saved.notes}</p>
                    </div>
                  )}

                  <div style={styles.cardActions}>
                    <button 
                      style={styles.noteBtn}
                      onClick={() => handleAddNote(saved._id, saved.notes)}
                    >
                      {saved.notes ? '✏️ Edit Note' : '📝 Add Note'}
                    </button>
                    <button 
                      style={styles.shareBtn}
                      onClick={() => alert('Share feature coming soon!')}
                    >
                      📤 Share
                    </button>
                  </div>

                  <p style={styles.savedDate}>
                    Saved on {new Date(saved.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

const styles = {
  container: { display: 'flex', minHeight: '100vh', backgroundColor: '#f5f5f5', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' },
  loginPrompt: { flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' },
  loginTitle: { fontSize: '32px', fontWeight: 'bold', color: '#333', marginBottom: '24px' },
  loginBtn: { padding: '12px 32px', backgroundColor: '#E91E63', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '16px', cursor: 'pointer' },
  sidebar: { width: '220px', height: '100vh', backgroundColor: '#fff', borderRight: '1px solid #e0e0e0', display: 'flex', flexDirection: 'column', padding: '20px 0', position: 'fixed', left: 0, top: 0 },
  logo: { display: 'flex', alignItems: 'center', padding: '0 20px', marginBottom: '30px', gap: '10px', cursor: 'pointer' },
  logoIcon: { width: '32px', height: '32px', borderRadius: '50%', backgroundColor: '#E91E63', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px', fontWeight: 'bold' },
  logoText: { fontSize: '24px', fontWeight: 'bold', color: '#333' },
  navMenu: { display: 'flex', flexDirection: 'column', gap: '5px', flex: 1 },
  navItem: { display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 20px', border: 'none', backgroundColor: 'transparent', cursor: 'pointer', fontSize: '15px', color: '#666', textAlign: 'left', transition: 'all 0.2s ease' },
  navItemActive: { backgroundColor: '#FCE4EC', color: '#E91E63', fontWeight: '500' },
  navIcon: { fontSize: '20px' },
  userSection: { padding: '0 20px', marginTop: 'auto' },
  userBtn: { display: 'flex', alignItems: 'center', gap: '10px', padding: '10px', border: 'none', backgroundColor: 'transparent', cursor: 'pointer', fontSize: '14px', color: '#333', width: '100%' },
  avatar: { width: '32px', height: '32px', borderRadius: '50%', backgroundColor: '#E91E63', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', fontWeight: 'bold' },
  mainContent: { flex: 1, padding: '40px', marginLeft: '220px', overflowY: 'auto', minHeight: '100vh' },
  header: { marginBottom: '32px' },
  title: { fontSize: '36px', fontWeight: 'bold', color: '#333', margin: '0 0 8px 0' },
  subtitle: { fontSize: '16px', color: '#999', margin: 0 },
  filterBar: { display: 'flex', gap: '12px', marginBottom: '32px', flexWrap: 'wrap' },
  filterBtn: { padding: '10px 20px', border: '1px solid #e0e0e0', backgroundColor: '#fff', borderRadius: '8px', cursor: 'pointer', fontSize: '14px', color: '#666', transition: 'all 0.2s ease' },
  filterBtnActive: { backgroundColor: '#E91E63', color: '#fff', borderColor: '#E91E63' },
  loadingContainer: { textAlign: 'center', padding: '60px', color: '#666' },
  spinner: { width: '40px', height: '40px', border: '4px solid #f0f0f0', borderTop: '4px solid #E91E63', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 16px' },
  emptyState: { textAlign: 'center', padding: '80px 40px', backgroundColor: '#fff', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)' },
  emptyIcon: { fontSize: '64px', marginBottom: '24px' },
  emptyTitle: { fontSize: '28px', fontWeight: 'bold', color: '#333', margin: '0 0 16px 0' },
  emptyText: { fontSize: '16px', color: '#666', margin: '0 0 32px 0', maxWidth: '500px', marginLeft: 'auto', marginRight: 'auto' },
  exploreBtn: { padding: '14px 32px', backgroundColor: '#E91E63', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '16px', fontWeight: '500', cursor: 'pointer' },
  outfitsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '24px' },
  outfitCard: { backgroundColor: '#fff', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)', border: '1px solid #f0f0f0', transition: 'transform 0.2s ease, boxShadow 0.2s ease' },
  imageContainer: { position: 'relative', width: '100%', height: '320px', overflow: 'hidden' },
  outfitImage: { width: '100%', height: '100%', objectFit: 'cover' },
  imageOverlay: { position: 'absolute', top: '12px', right: '12px', display: 'flex', gap: '8px' },
  removeIconBtn: { width: '40px', height: '40px', borderRadius: '50%', backgroundColor: 'rgba(255, 255, 255, 0.95)', border: 'none', cursor: 'pointer', fontSize: '18px', boxShadow: '0 2px 8px rgba(0, 0, 0, 0.2)', transition: 'transform 0.2s ease' },
  cardContent: { padding: '20px' },
  outfitTitle: { fontSize: '20px', fontWeight: 'bold', color: '#333', margin: '0 0 12px 0' },
  occasionBadge: { display: 'inline-block', padding: '6px 14px', backgroundColor: '#FCE4EC', color: '#E91E63', borderRadius: '6px', fontSize: '13px', fontWeight: '500', marginBottom: '16px' },
  authorInfo: { display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', backgroundColor: '#f8f8f8', borderRadius: '8px', marginBottom: '16px' },
  smallAvatar: { width: '36px', height: '36px', borderRadius: '50%', backgroundColor: '#E91E63', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', fontWeight: 'bold', flexShrink: 0 },
  authorName: { fontSize: '14px', fontWeight: '600', color: '#333', margin: '0 0 4px 0' },
  authorProfession: { fontSize: '12px', color: '#666', margin: 0 },
  notesBox: { padding: '12px', backgroundColor: '#fffbf0', border: '1px solid #ffe0a0', borderRadius: '8px', marginBottom: '16px' },
  notesLabel: { fontSize: '12px', fontWeight: '600', color: '#f59e0b', margin: '0 0 6px 0' },
  notesText: { fontSize: '14px', color: '#333', margin: 0, lineHeight: '1.5' },
  cardActions: { display: 'flex', gap: '8px', marginBottom: '12px' },
  noteBtn: { flex: 1, padding: '10px', backgroundColor: '#f8f8f8', color: '#333', border: '1px solid #e0e0e0', borderRadius: '6px', cursor: 'pointer', fontSize: '14px', fontWeight: '500', transition: 'all 0.2s ease' },
  shareBtn: { flex: 1, padding: '10px', backgroundColor: '#E91E63', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '14px', fontWeight: '500' },
  savedDate: { fontSize: '12px', color: '#999', margin: 0, textAlign: 'center' }
};

const styleSheet = document.createElement('style');
styleSheet.textContent = '@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }';
document.head.appendChild(styleSheet);

export default SavedCollectionPage;