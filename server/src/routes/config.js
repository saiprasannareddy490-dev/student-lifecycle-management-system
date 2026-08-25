const express = require('express');
const router = express.Router();
const { supabase, isConfigured, supabaseUrl } = require('../config/supabase');

// GET /api/config/status - Check Supabase cloud status vs mock mode
router.get('/status', async (req, res) => {
  let dbConnection = 'Standalone Hybrid (Mock Memory Active)';
  let pingOk = false;

  if (isConfigured && supabase) {
    try {
      const { data, error } = await supabase.from('departments').select('count', { count: 'exact' });
      if (!error) {
        dbConnection = 'Supabase Cloud Connected (PostgreSQL)';
        pingOk = true;
      } else {
        dbConnection = `Supabase Configured (Tables pending migration): ${error.message}`;
      }
    } catch (err) {
      dbConnection = `Supabase Error: ${err.message}`;
    }
  }

  res.json({
    success: true,
    system: 'Student Lifecycle Management System (SLMS)',
    version: '1.0.0',
    mode: isConfigured ? 'Supabase-Connected' : 'Hybrid-Mock',
    supabaseUrl: supabaseUrl ? `${supabaseUrl.substring(0, 15)}...` : 'Not configured (using local memory store)',
    dbStatus: dbConnection,
    isSupabaseReady: pingOk
  });
});

module.exports = router;
