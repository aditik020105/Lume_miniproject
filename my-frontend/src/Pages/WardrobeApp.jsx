import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import './WardrobeApp.css';
import { getWardrobeItems, addWardrobeItem, deleteWardrobeItem } from '../api';

const WardrobeApp = () => {
  const navigate = useNavigate();
  const [wardrobeItems, setWardrobeItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploadMeta, setUploadMeta] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    getWardrobeItems()
      .then(items => {
        if (mounted) setWardrobeItems(items);
      })
      .catch(err => console.error(err))
      .finally(() => mounted && setLoading(false));
    return () => { mounted = false; };
  }, []);

  const handleUploadClick = async () => {
    // quick prompts for metadata, then open file selector
    const name = window.prompt('Item name', `Item ${wardrobeItems.length + 1}`);
    if (name === null) return; // cancelled
    const category = window.prompt('Category', 'Clothing') || '';
    setUploadMeta({ name, category });
    // trigger file selector
    if (fileInputRef.current) fileInputRef.current.click();
  };

  const handleFileChange = async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file || !uploadMeta) return;
    try {
       console.log('Uploading file:', file.name, file.type, file.size);
      const created = await addWardrobeItem({ name: uploadMeta.name, category: uploadMeta.category, file });
      setWardrobeItems(prev => [created, ...prev]);
    } catch (err) {
      console.error(err);
      window.alert('Upload failed sdk');
    } finally {
      setUploadMeta(null);
      e.target.value = null; // reset input
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this item?')) return;
    try {
      await deleteWardrobeItem(id);
      setWardrobeItems(prev => prev.filter(i => i._id !== id && i.id !== id));
    } catch (err) {
      console.error(err);
      window.alert('Delete failed');
    }
  };

  return (
    <div className="app-container">
      <main className="main-content">
        <div className="header">
          <div>
            <h1 className="title">My Wardrobe</h1>
            <p className="subtitle">Your digital closet. Upload and manage your items here.</p>
          </div>
          <input ref={fileInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleFileChange} />
          <button className="upload-btn" onClick={handleUploadClick}>
            <span className="upload-icon">📤</span>
            Upload Item
          </button>
        </div>

        <div className="content-area">
          {loading ? (
            <div>Loading...</div>
          ) : wardrobeItems.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">👔</div>
              <h2 className="empty-title">Your wardrobe is empty</h2>
              <p className="empty-text">Click "Upload Item" to add your first clothing item</p>
            </div>
          ) : (
            <div className="items-grid">
              {wardrobeItems.map(item => {
                const imgSrc = item.imageUrl || item.image.url || item.url || '';
                return (
                  <div key={item._id || item.id} className="item-card">
                    <div className="item-image">
                      <img src={imgSrc} alt={item.name} />
                    </div>
                    <div className="item-info">
                      <h3 className="item-name">{item.name}</h3>
                      <p className="item-category">{item.category}</p>
                      <button className="delete-btn" onClick={() => handleDelete(item._id || item.id)}>Delete</button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default WardrobeApp;