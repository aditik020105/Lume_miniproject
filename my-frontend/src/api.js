const API_URL = 'http://localhost:5000/api';

// Get token from localStorage
const getAuthHeader = () => {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  return user.token ? { Authorization: `Bearer ${user.token}` } : {};
};

// Auth APIs
export const register = async (userData) => {
  const response = await fetch(`${API_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(userData)
  });
  if (!response.ok) throw new Error('Registration failed');
  return response.json();
};

export const login = async (credentials) => {
  const response = await fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials)
  });
  if (!response.ok) throw new Error('Login failed');
  return response.json();
};

// Profile APIs
export const getProfile = async () => {
  const response = await fetch(`${API_URL}/profile`, {
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeader()
    }
  });
  if (!response.ok) throw new Error('Failed to fetch profile');
  return response.json();
};

export const updateProfile = async (profileData) => {
  const response = await fetch(`${API_URL}/profile`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeader()
    },
    body: JSON.stringify(profileData)
  });
  if (!response.ok) throw new Error('Failed to update profile');
  return response.json();
};

// Outfit APIs
export const getOutfitsByProfession = async (profession) => {
  const response = await fetch(`${API_URL}/outfits/by-profession/${encodeURIComponent(profession)}`, {
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeader()
    }
  });
  if (!response.ok) throw new Error('Failed to fetch outfits');
  return response.json();
};

export const createOutfit = async (outfitData) => {
  const response = await fetch(`${API_URL}/outfits`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeader()
    },
    body: JSON.stringify(outfitData)
  });
  if (!response.ok) throw new Error('Failed to create outfit');
  return response.json();
};

export const likeOutfit = async (outfitId) => {
  const response = await fetch(`${API_URL}/outfits/${outfitId}/like`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeader()
    }
  });
  if (!response.ok) throw new Error('Failed to like outfit');
  return response.json();
};

// Wardrobe APIs
export const getWardrobeItems = async () => {
  const response = await fetch(`${API_URL}/wardrobe`, {
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeader()
    }
  });
  if (!response.ok) throw new Error('Failed to fetch wardrobe items');
  return response.json();
};

export const addWardrobeItem = async ({ name, category, file }) => {
  const formData = new FormData();
  formData.append('name', name);
  formData.append('category', category);
  formData.append('image', file);

  const response = await fetch(`${API_URL}/wardrobe`, {
    method: 'POST',
    headers: getAuthHeader(),
    body: formData
  });
  if (!response.ok) throw new Error('Failed to add wardrobe item');
  return response.json();
};

export const deleteWardrobeItem = async (id) => {
  const response = await fetch(`${API_URL}/wardrobe/${id}`, {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeader()
    }
  });
  if (!response.ok) throw new Error('Failed to delete wardrobe item');
  return response.json();
};

// AI Suggestions API
export const generateAISuggestion = async (suggestionData) => {
  const response = await fetch(`${API_URL}/suggestions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeader()
    },
    body: JSON.stringify(suggestionData)
  });
  if (!response.ok) throw new Error('Failed to generate suggestion');
  return response.json();
};