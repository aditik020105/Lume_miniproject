import { useState, useEffect } from 'react';

const UserProfile = () => {
  const [carouselIndex, setCarouselIndex] = useState(0);
  const [isEditing, setIsEditing] = useState(false);
  const [user, setUser] = useState(null);
  const [savedOutfits, setSavedOutfits] = useState([]);
  const [loadingOutfits, setLoadingOutfits] = useState(false);
  const [savedStatus, setSavedStatus] = useState({});
  const [showSavedCollection, setShowSavedCollection] = useState(false);
  const [mySavedOutfits, setMySavedOutfits] = useState([]);
  
  const bodyTypeOptions = ['Not specified', 'Apple', 'Pear', 'Hourglass', 'Rectangle', 'Inverted Triangle', 'Oval'];
  const stylePreferenceOptions = ['Not specified', 'Casual', 'Smart Casual', 'Business Professional', 'Bohemian', 'Minimalist', 'Streetwear', 'Vintage', 'Preppy', 'Sporty', 'Elegant', 'Edgy'];
  const colorOptions = ['Black', 'White', 'Gray', 'Navy', 'Beige', 'Brown', 'Red', 'Pink', 'Orange', 'Yellow', 'Green', 'Blue', 'Purple', 'Gold', 'Silver', 'Burgundy', 'Olive', 'Teal', 'Coral', 'Lavender'];
  
  const [profile, setProfile] = useState({
    name: '', email: '', username: '', profession: '', bodyType: 'Not specified',
    stylePreference: 'Not specified', favoriteColors: [], avatar: ''
  });

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        const userData = JSON.parse(storedUser);
        setUser(userData);
        setProfile({
          name: userData.username || userData.name || 'User',
          email: userData.email || '',
          username: userData.username || '',
          profession: userData.profession || 'Not specified',
          bodyType: userData.bodyType || 'Not specified',
          stylePreference: userData.stylePreference || 'Not specified',
          favoriteColors: userData.favoriteColors || ['Black', 'Navy', 'White'],
          avatar: (userData.username || userData.name || userData.email || 'U').charAt(0).toUpperCase()
        });
      } catch (error) {
        console.error('Error parsing user data:', error);
      }
    }
  }, []);

  useEffect(() => {
    if (profile.profession && profile.profession !== 'Not specified') {
      fetchOutfitsByProfession();
    }
  }, [profile.profession]);

  useEffect(() => {
    if (user) {
      fetchMySavedOutfits();
    }
  }, [user]);

  const fetchOutfitsByProfession = async () => {
    setLoadingOutfits(true);
    try {
      const response = await fetch(`http://localhost:5000/api/outfits/by-profession/${encodeURIComponent(profile.profession)}`, {
        headers: { 'Authorization': `Bearer ${user?.token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setSavedOutfits(data);
      } else {
        setSavedOutfits(getMockOutfits());
      }
    } catch (error) {
      console.error('Error fetching outfits:', error);
      setSavedOutfits(getMockOutfits());
    } finally {
      setLoadingOutfits(false);
    }
  };

  const fetchMySavedOutfits = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/saved-outfits', {
        headers: { 'Authorization': `Bearer ${user?.token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setMySavedOutfits(data);
      }
    } catch (error) {
      console.error('Error fetching saved outfits:', error);
    }
  };

  const getMockOutfits = () => [
    { id: 1, userName: 'Sarah Chen', profession: profile.profession, image: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=400', outfit: 'Blazer + Jeans + Sneakers', likes: 234, occasion: 'Office Casual' },
    { id: 2, userName: 'Emma Davis', profession: profile.profession, image: 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=400', outfit: 'Turtleneck + Wide Pants', likes: 189, occasion: 'Work Meeting' },
    { id: 3, userName: 'Olivia Martinez', profession: profile.profession, image: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=400', outfit: 'Shirt Dress + Ankle Boots', likes: 312, occasion: 'Team Lunch' },
    { id: 4, userName: 'Jay Cameron', profession: profile.profession, image: 'https://images.unsplash.com/photo-1487222477894-8943e31ef7b2?w=400', outfit: 'Cardigan + T-shirt + Chinos', likes: 156, occasion: 'Remote Work' },
    { id: 5, userName: 'Ava Thompson', profession: profile.profession, image: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=400', outfit: 'Blazer + Midi Skirt', likes: 278, occasion: 'Conference' }
  ];

  const handleSaveOutfit = async (outfit) => {
    try {
      const outfitId = outfit._id || outfit.id;
      
      const response = await fetch('http://localhost:5000/api/saved-outfits', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user?.token}`
        },
        body: JSON.stringify({
          outfitId: outfitId,
          outfit: outfit.outfit,
          occasion: outfit.occasion,
          imageUrl: outfit.imageUrl || outfit.image,
          userName: outfit.userName,
          profession: outfit.profession
        })
      });

      if (response.ok) {
        setSavedStatus(prev => ({ ...prev, [outfitId]: true }));
        alert('✅ Outfit saved to your collection!');
        fetchMySavedOutfits();
      } else {
        const error = await response.json();
        alert(error.message || 'Failed to save outfit');
      }
    } catch (error) {
      console.error('Error saving outfit:', error);
      alert('Error saving outfit. Please try again.');
    }
  };

  const handleRemoveSavedOutfit = async (savedOutfitId) => {
    if (!confirm('Remove this outfit from your collection?')) return;
    
    try {
      const response = await fetch(`http://localhost:5000/api/saved-outfits/${savedOutfitId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${user?.token}` }
      });

      if (response.ok) {
        alert('Outfit removed from collection');
        fetchMySavedOutfits();
      }
    } catch (error) {
      console.error('Error removing outfit:', error);
    }
  };

  const handlePrevious = () => setCarouselIndex((prev) => (prev === 0 ? savedOutfits.length - 1 : prev - 1));
  const handleNext = () => setCarouselIndex((prev) => (prev === savedOutfits.length - 1 ? 0 : prev + 1));
  const handleEditToggle = () => setIsEditing(!isEditing);
  const handleProfileChange = (field, value) => setProfile(prev => ({ ...prev, [field]: value }));

  const handleSaveProfile = async () => {
    setIsEditing(false);
    if (user) {
      const updatedUser = { ...user, username: profile.name, name: profile.name, profession: profile.profession, bodyType: profile.bodyType, stylePreference: profile.stylePreference, favoriteColors: profile.favoriteColors };
      localStorage.setItem('user', JSON.stringify(updatedUser));
      setUser(updatedUser);
      try {
        await fetch('http://localhost:5000/api/profile', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${user.token}` },
          body: JSON.stringify({ username: profile.name, profession: profile.profession, bodyType: profile.bodyType, stylePreference: profile.stylePreference, favoriteColors: profile.favoriteColors })
        });
      } catch (error) {
        console.error('Error saving profile:', error);
      }
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    window.location.href = '/auth';
  };

  const handleToggleColor = (color) => {
    setProfile(prev => {
      const colors = prev.favoriteColors;
      return colors.includes(color) 
        ? { ...prev, favoriteColors: colors.filter(c => c !== color) }
        : { ...prev, favoriteColors: [...colors, color] };
    });
  };

  if (!user) {
    return (
      <div style={styles.container}>
        <div style={styles.loginPrompt}>
          <div style={styles.loginPromptContent}>
            <h2 style={styles.loginPromptTitle}>Please Log In</h2>
            <p style={styles.loginPromptText}>You need to be logged in to view your profile.</p>
            <button style={styles.loginPromptBtn} onClick={() => window.location.href = '/auth'}>Go to Login</button>
          </div>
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
          <button style={styles.navItem} onClick={() => window.location.href = '/dashboard'}><span style={styles.navIcon}>📊</span>Dashboard</button>
          <button style={styles.navItem} onClick={() => window.location.href = '/wardrobe'}><span style={styles.navIcon}>👗</span>Wardrobe</button>
          <button style={styles.navItem} onClick={() => window.location.href = '/ai-suggestions'}><span style={styles.navIcon}>✨</span>AI Suggestions</button>
          <button style={{...styles.navItem, ...styles.navItemActive}}><span style={styles.navIcon}>👤</span>Profile</button>
        </nav>
        <div style={styles.userSection}>
          <button style={styles.userBtn}><span style={styles.avatar}>{profile.avatar}</span>{profile.name || profile.username}</button>
          <button style={styles.logoutBtn} onClick={handleLogout}>🚪 Logout</button>
        </div>
      </aside>

      <main style={styles.mainContent}>
        <div style={styles.header}>
          <div style={styles.headerTop}>
            <div>
              <h1 style={styles.title}>My Profile</h1>
              <p style={styles.subtitle}>Manage your personal information and style preferences</p>
            </div>
            <button style={styles.viewCollectionBtn} onClick={() => setShowSavedCollection(!showSavedCollection)}>
              {showSavedCollection ? '👔 View Inspiration' : '💾 My Saved Collection'} ({mySavedOutfits.length})
            </button>
          </div>
        </div>

        {!showSavedCollection ? (
          <>
            <div style={styles.profileSection}>
              <div style={styles.profileCard}>
                <div style={styles.profileHeader}>
                  <div style={styles.profileAvatar}>
                    <div style={styles.avatarLarge}>{profile.avatar}</div>
                    <button style={styles.editAvatarBtn}>📷</button>
                  </div>
                  <div style={styles.profileHeaderInfo}>
                    <h2 style={styles.profileName}>{profile.name || profile.username}</h2>
                    <p style={styles.profileEmail}>{profile.email}</p>
                    <span style={styles.professionBadge}>💼 {profile.profession}</span>
                  </div>
                  <button style={styles.editBtn} onClick={handleEditToggle}>{isEditing ? '✕ Cancel' : '✏️ Edit Profile'}</button>
                </div>

                <div style={styles.profileDetails}>
                  <div style={styles.detailsGrid}>
                    <div style={styles.detailItem}>
                      <label style={styles.detailLabel}>Full Name</label>
                      {isEditing ? <input type="text" value={profile.name} onChange={(e) => handleProfileChange('name', e.target.value)} style={styles.detailInput} placeholder="Enter your name" /> : <p style={styles.detailValue}>{profile.name || 'Not specified'}</p>}
                    </div>
                    <div style={styles.detailItem}>
                      <label style={styles.detailLabel}>Email</label>
                      <p style={styles.detailValue}>{profile.email}</p>
                    </div>
                    <div style={styles.detailItem}>
                      <label style={styles.detailLabel}>Profession</label>
                      {isEditing ? <input type="text" value={profile.profession} onChange={(e) => handleProfileChange('profession', e.target.value)} style={styles.detailInput} placeholder="e.g., Software Engineer" /> : <p style={styles.detailValue}>{profile.profession}</p>}
                    </div>
                    <div style={styles.detailItem}>
                      <label style={styles.detailLabel}>Body Type</label>
                      {isEditing ? <select value={profile.bodyType} onChange={(e) => handleProfileChange('bodyType', e.target.value)} style={styles.detailSelect}>{bodyTypeOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}</select> : <p style={styles.detailValue}>{profile.bodyType}</p>}
                    </div>
                    <div style={styles.detailItem}>
                      <label style={styles.detailLabel}>Style Preference</label>
                      {isEditing ? <select value={profile.stylePreference} onChange={(e) => handleProfileChange('stylePreference', e.target.value)} style={styles.detailSelect}>{stylePreferenceOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}</select> : <p style={styles.detailValue}>{profile.stylePreference}</p>}
                    </div>
                    <div style={styles.detailItem}>
                      <label style={styles.detailLabel}>Favorite Colors</label>
                      {isEditing ? (
                        <div style={styles.colorGrid}>
                          {colorOptions.map(color => {
                            const isSelected = profile.favoriteColors.includes(color);
                            return <button key={color} onClick={() => handleToggleColor(color)} style={{...styles.colorOption, ...(isSelected ? styles.colorOptionSelected : {})}}>{color}{isSelected && ' ✓'}</button>;
                          })}
                        </div>
                      ) : (
                        <div style={styles.colorList}>
                          {profile.favoriteColors.length > 0 ? profile.favoriteColors.map((color, idx) => <span key={idx} style={styles.colorTag}>{color}</span>) : <span style={styles.detailValue}>No colors selected</span>}
                        </div>
                      )}
                    </div>
                  </div>
                  {isEditing && <button style={styles.saveBtn} onClick={handleSaveProfile}>💾 Save Changes</button>}
                </div>
              </div>
            </div>

            <div style={styles.inspirationSection}>
              <div style={styles.sectionHeader}>
                <h2 style={styles.sectionTitle}>Outfit Inspiration from {profile.profession}s</h2>
                <p style={styles.sectionSubtitle}>See what other professionals in your field are wearing</p>
              </div>

              {loadingOutfits ? (
                <div style={styles.loadingContainer}><p>Loading outfits...</p></div>
              ) : savedOutfits.length === 0 ? (
                <div style={styles.emptyContainer}><p>No outfits available for your profession yet.</p></div>
              ) : (
                <>
                  <div style={styles.carouselContainer}>
                    <button style={{...styles.carouselBtn, ...styles.carouselBtnPrev}} onClick={handlePrevious}>‹</button>
                    <div style={styles.carouselTrack}>
                      {savedOutfits.map((outfit, index) => {
                        const offset = index - carouselIndex;
                        const isActive = offset === 0;
                        const isVisible = Math.abs(offset) <= 2;
                        return (
                          <div key={outfit._id || outfit.id} style={{...styles.carouselCard, transform: `translateX(${offset * 105}%) scale(${isActive ? 1 : 0.85})`, opacity: isVisible ? (isActive ? 1 : 0.5) : 0, zIndex: isActive ? 10 : 5 - Math.abs(offset), pointerEvents: isActive ? 'auto' : 'none'}}>
                            <div style={styles.outfitImage}>
                              <img src={outfit.imageUrl || outfit.image} alt={outfit.outfit} style={styles.outfitImg} />
                              <div style={styles.outfitOverlay}><span style={styles.likesCount}>❤️ {outfit.likes}</span></div>
                            </div>
                            <div style={styles.outfitInfo}>
                              <div style={styles.outfitUser}>
                                <div style={styles.outfitAvatar}>{outfit.userName.charAt(0)}</div>
                                <div>
                                  <h4 style={styles.outfitUserName}>{outfit.userName}</h4>
                                  <p style={styles.outfitProfession}>{outfit.profession}</p>
                                </div>
                              </div>
                              <h3 style={styles.outfitTitle}>{outfit.outfit}</h3>
                              <span style={styles.occasionTag}>{outfit.occasion}</span>
                              <button style={styles.saveOutfitBtn} onClick={() => handleSaveOutfit(outfit)}>
                                {savedStatus[outfit._id || outfit.id] ? '✅ Saved!' : '💾 Save to My Collection'}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    <button style={{...styles.carouselBtn, ...styles.carouselBtnNext}} onClick={handleNext}>›</button>
                  </div>
                  <div style={styles.carouselIndicators}>
                    {savedOutfits.map((_, index) => <button key={index} style={{...styles.indicator, ...(index === carouselIndex ? styles.indicatorActive : {})}} onClick={() => setCarouselIndex(index)} />)}
                  </div>
                </>
              )}
            </div>
          </>
        ) : (
          <div style={styles.savedCollectionSection}>
            <h2 style={styles.sectionTitle}>My Saved Outfits Collection</h2>
            <p style={styles.sectionSubtitle}>Your curated outfit inspiration ({mySavedOutfits.length} outfits)</p>
            
            {mySavedOutfits.length === 0 ? (
              <div style={styles.emptyContainer}>
                <p>You haven't saved any outfits yet. Start browsing inspiration to build your collection!</p>
              </div>
            ) : (
              <div style={styles.savedGrid}>
                {mySavedOutfits.map(saved => (
                  <div key={saved._id} style={styles.savedCard}>
                    <img src={saved.outfitDetails.imageUrl} alt={saved.outfitDetails.outfit} style={styles.savedImage} />
                    <div style={styles.savedCardContent}>
                      <h3 style={styles.savedOutfitTitle}>{saved.outfitDetails.outfit}</h3>
                      <p style={styles.savedFrom}>From: {saved.outfitDetails.userName}</p>
                      <button style={styles.removeBtn} onClick={() => handleRemoveSavedOutfit(saved._id)}>🗑️ Remove</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

const styles = {
  container: { display: 'flex', minHeight: '100vh', backgroundColor: '#f5f5f5', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' },
  loginPrompt: { flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' },
  loginPromptContent: { textAlign: 'center', padding: '40px', backgroundColor: '#fff', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)' },
  loginPromptTitle: { fontSize: '32px', fontWeight: 'bold', color: '#333', marginBottom: '16px' },
  loginPromptText: { fontSize: '16px', color: '#666', marginBottom: '24px' },
  loginPromptBtn: { padding: '12px 32px', backgroundColor: '#E91E63', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '16px', fontWeight: '500', cursor: 'pointer' },
  sidebar: { width: '220px', height: '100vh', backgroundColor: '#fff', borderRight: '1px solid #e0e0e0', display: 'flex', flexDirection: 'column', padding: '20px 0', position: 'fixed', left: 0, top: 0 },
  logo: { display: 'flex', alignItems: 'center', padding: '0 20px', marginBottom: '30px', gap: '10px', cursor: 'pointer' },
  logoIcon: { width: '32px', height: '32px', borderRadius: '50%', backgroundColor: '#E91E63', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px', fontWeight: 'bold' },
  logoText: { fontSize: '24px', fontWeight: 'bold', color: '#333' },
  navMenu: { display: 'flex', flexDirection: 'column', gap: '5px', flex: 1 },
  navItem: { display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 20px', border: 'none', backgroundColor: 'transparent', cursor: 'pointer', fontSize: '15px', color: '#666', textAlign: 'left', transition: 'all 0.2s ease' },
  navItemActive: { backgroundColor: '#FCE4EC', color: '#E91E63', fontWeight: '500' },
  navIcon: { fontSize: '20px' },
  userSection: { padding: '0 20px', marginTop: 'auto' },
  userBtn: { display: 'flex', alignItems: 'center', gap: '10px', padding: '10px', border: 'none', backgroundColor: 'transparent', cursor: 'pointer', fontSize: '14px', color: '#333', width: '100%', marginBottom: '8px' },
  logoutBtn: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '10px', border: '1px solid #e0e0e0', backgroundColor: 'transparent', cursor: 'pointer', fontSize: '14px', color: '#666', width: '100%', borderRadius: '8px' },
  avatar: { width: '32px', height: '32px', borderRadius: '50%', backgroundColor: '#E91E63', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', fontWeight: 'bold' },
  mainContent: { flex: 1, padding: '40px', marginLeft: '220px', overflowY: 'auto', height: '100vh' },
  header: { marginBottom: '40px' },
  headerTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' },
  title: { fontSize: '36px', fontWeight: 'bold', color: '#333', margin: '0 0 8px 0' },
  subtitle: { fontSize: '16px', color: '#999', margin: 0 },
  viewCollectionBtn: { padding: '12px 24px', backgroundColor: '#E91E63', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '15px', fontWeight: '500', whiteSpace: 'nowrap' },
  profileSection: { marginBottom: '50px' },
  profileCard: { backgroundColor: '#fff', borderRadius: '12px', padding: '32px', boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)', border: '1px solid #f0f0f0' },
  profileHeader: { display: 'flex', alignItems: 'flex-start', gap: '24px', marginBottom: '32px' },
  profileAvatar: { position: 'relative' },
  avatarLarge: { width: '100px', height: '100px', borderRadius: '50%', backgroundColor: '#E91E63', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '40px', fontWeight: 'bold' },
  editAvatarBtn: { position: 'absolute', bottom: '0', right: '0', width: '32px', height: '32px', borderRadius: '50%', backgroundColor: '#fff', border: '2px solid #E91E63', cursor: 'pointer', fontSize: '14px' },
  profileHeaderInfo: { flex: 1 },
  profileName: { fontSize: '28px', fontWeight: 'bold', color: '#333', margin: '0 0 8px 0' },
  profileEmail: { fontSize: '16px', color: '#666', margin: '0 0 12px 0' },
  professionBadge: { display: 'inline-block', padding: '6px 16px', backgroundColor: '#FCE4EC', color: '#E91E63', borderRadius: '20px', fontSize: '14px', fontWeight: '500' },
  editBtn: { padding: '10px 20px', backgroundColor: '#E91E63', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '14px', fontWeight: '500' },
  profileDetails: { borderTop: '1px solid #f0f0f0', paddingTop: '24px' },
  detailsGrid: { display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '24px', marginBottom: '24px' },
  detailItem: { display: 'flex', flexDirection: 'column', gap: '8px' },
  detailLabel: { fontSize: '14px', fontWeight: '500', color: '#666' },
  detailValue: { fontSize: '16px', color: '#333', margin: 0 },
  detailInput: { padding: '10px 12px', fontSize: '16px', border: '1px solid #e0e0e0', borderRadius: '6px', fontFamily: 'inherit' },
  detailSelect: { padding: '10px 12px', fontSize: '16px', border: '1px solid #e0e0e0', borderRadius: '6px', fontFamily: 'inherit', backgroundColor: '#fff', cursor: 'pointer' },
  colorGrid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px', maxHeight: '200px', overflowY: 'auto' },
  colorOption: { padding: '8px 12px', fontSize: '13px', border: '1px solid #e0e0e0', borderRadius: '6px', backgroundColor: '#fff', cursor: 'pointer', transition: 'all 0.2s ease' },
  colorOptionSelected: { backgroundColor: '#E91E63', color: '#fff', borderColor: '#E91E63' },
  colorList: { display: 'flex', gap: '8px', flexWrap: 'wrap' },
  colorTag: { padding: '6px 12px', backgroundColor: '#f8f8f8', border: '1px solid #e0e0e0', borderRadius: '6px', fontSize: '14px', color: '#333' },
  saveBtn: { padding: '12px 24px', backgroundColor: '#E91E63', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '16px', fontWeight: '500', width: '100%', marginTop: '16px' },
  inspirationSection: { marginTop: '50px' },
  sectionHeader: { marginBottom: '32px' },
  sectionTitle: { fontSize: '28px', fontWeight: 'bold', color: '#333', margin: '0 0 8px 0' },
  sectionSubtitle: { fontSize: '16px', color: '#666', margin: 0 },
  loadingContainer: { textAlign: 'center', padding: '40px', fontSize: '18px', color: '#666' },
  emptyContainer: { textAlign: 'center', padding: '40px', fontSize: '16px', color: '#999', backgroundColor: '#fff', borderRadius: '12px', border: '1px solid #f0f0f0' },
  carouselContainer: { position: 'relative', height: '600px', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', marginBottom: '24px' },
  carouselTrack: { display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', width: '100%', height: '100%' },
  carouselCard: { position: 'absolute', width: '400px', backgroundColor: '#fff', borderRadius: '16px', boxShadow: '0 8px 24px rgba(0, 0, 0, 0.12)', overflow: 'hidden', transition: 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)', border: '1px solid #f0f0f0' },
  outfitImage: { position: 'relative', width: '100%', height: '400px', overflow: 'hidden' },
  outfitImg: { width: '100%', height: '100%', objectFit: 'cover' },
  outfitOverlay: { position: 'absolute', top: '16px', right: '16px', padding: '8px 16px', backgroundColor: 'rgba(0, 0, 0, 0.7)', borderRadius: '20px', color: '#fff', fontSize: '14px', fontWeight: '500' },
  likesCount: { display: 'flex', alignItems: 'center', gap: '6px' },
  outfitInfo: { padding: '24px' },
  outfitUser: { display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' },
  outfitAvatar: { width: '40px', height: '40px', borderRadius: '50%', backgroundColor: '#E91E63', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px', fontWeight: 'bold' },
  outfitUserName: { fontSize: '16px', fontWeight: '600', color: '#333', margin: '0 0 4px 0' },
  outfitProfession: { fontSize: '13px', color: '#666', margin: 0 },
  outfitTitle: { fontSize: '20px', fontWeight: 'bold', color: '#333', margin: '0 0 12px 0' },
  occasionTag: { display: 'inline-block', padding: '6px 12px', backgroundColor: '#FCE4EC', color: '#E91E63', borderRadius: '6px', fontSize: '13px', fontWeight: '500', marginBottom: '16px' },
  saveOutfitBtn: { width: '100%', padding: '12px', backgroundColor: '#E91E63', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '15px', fontWeight: '500', transition: 'all 0.2s ease' },
  carouselBtn: { position: 'absolute', top: '50%', transform: 'translateY(-50%)', width: '50px', height: '50px', borderRadius: '50%', backgroundColor: '#fff', border: '2px solid #E91E63', color: '#E91E63', fontSize: '28px', cursor: 'pointer', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)' },
  carouselBtnPrev: { left: '20px' },
  carouselBtnNext: { right: '20px' },
  carouselIndicators: { display: 'flex', justifyContent: 'center', gap: '8px', marginTop: '24px' },
  indicator: { width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#e0e0e0', border: 'none', cursor: 'pointer', transition: 'all 0.3s ease', padding: 0 },
  indicatorActive: { backgroundColor: '#E91E63', width: '24px', borderRadius: '5px' },
  savedCollectionSection: { marginTop: '20px' },
  savedGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '24px', marginTop: '24px' },
  savedCard: { backgroundColor: '#fff', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)', border: '1px solid #f0f0f0', transition: 'transform 0.2s ease' },
  savedImage: { width: '100%', height: '300px', objectFit: 'cover' },
  savedCardContent: { padding: '20px' },
  savedOutfitTitle: { fontSize: '18px', fontWeight: 'bold', color: '#333', margin: '0 0 8px 0' },
  savedOccasion: { fontSize: '14px', color: '#666', margin: '0 0 8px 0' },
  savedFrom: { fontSize: '13px', color: '#999', margin: '0 0 16px 0' },
  removeBtn: { width: '100%', padding: '10px', backgroundColor: '#ff4444', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '14px', fontWeight: '500' }
};

export default UserProfile;