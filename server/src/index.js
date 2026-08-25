const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
require('dotenv').config();

// MongoDB connection
const { connectMongoDB } = require('./config/mongodb');

const authRoutes = require('./routes/auth');
const studentRoutes = require('./routes/students');
const academicRoutes = require('./routes/academics');
const attendanceRoutes = require('./routes/attendance');
const examRoutes = require('./routes/exams');
const feeRoutes = require('./routes/fees');
const placementRoutes = require('./routes/placements');
const documentRoutes = require('./routes/documents');
const noticeRoutes = require('./routes/notices');
const analyticsRoutes = require('./routes/analytics');
const configRoutes = require('./routes/config');
const activityRoutes = require('./routes/activities');

const app = express();
const PORT = process.env.PORT || 5000;

// Middlewares
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Initialize MongoDB (will fallback to mock store if connection fails)
connectMongoDB();

// Route Registrations
app.use('/api/auth', authRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/academics', academicRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/exams', examRoutes);
app.use('/api/fees', feeRoutes);
app.use('/api/placements', placementRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/notices', noticeRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/config', configRoutes);
app.use('/api/activities', activityRoutes);

// Root health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    system: 'Student Lifecycle Management System API',
    timestamp: new Date().toISOString()
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('API Error:', err);
  res.status(500).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});

if (require.main === module || process.env.VERCEL !== '1') {
  app.listen(PORT, () => {
    console.log(`🚀 Student Lifecycle Management Server listening on http://localhost:${PORT}`);
  });
}

module.exports = app;
