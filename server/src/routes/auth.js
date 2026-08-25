const express = require('express');
const router = express.Router();
const store = require('../data/mockStore');
const { supabase, isConfigured } = require('../config/supabase');

// GET /api/auth/personas - List all demo personas for 1-click login
router.get('/personas', (req, res) => {
  res.json({
    success: true,
    personas: store.profiles
  });
});

// POST /api/auth/login - Login with email/role
router.post('/login', async (req, res) => {
  const { email, role } = req.body;

  // Check if live Supabase is configured
  if (isConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('email', email)
        .single();
      if (data && !error) {
        return res.json({ success: true, user: data });
      }
    } catch (err) {
      console.log('Supabase auth fallback:', err.message);
    }
  }

  // Fallback to in-memory store
  let user = store.profiles.find(p => p.email.toLowerCase() === (email || '').toLowerCase());
  if (!user && role) {
    user = store.profiles.find(p => p.role === role);
  }
  if (!user) {
    // Default to admin or create a temporary session
    user = store.profiles[0];
  }

  res.json({
    success: true,
    user,
    token: `demo-token-${user.id}-${Date.now()}`
  });
});

// GET /api/auth/me - Current user session
router.get('/me', (req, res) => {
  const role = req.query.role || 'admin';
  const user = store.profiles.find(p => p.role === role) || store.profiles[0];
  res.json({ success: true, user });
});

module.exports = router;
