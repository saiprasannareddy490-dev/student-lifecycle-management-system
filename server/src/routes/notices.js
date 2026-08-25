const express = require('express');
const router = express.Router();
const store = require('../data/mockStore');
const { isMongoConnected } = require('../config/mongodb');
const Notice = require('../models/Notice');

// GET /api/notices - List campus notices
router.get('/', async (req, res) => {
  const { category, priority } = req.query;

  if (isMongoConnected()) {
    try {
      let query = { is_active: true };
      if (category && category !== 'ALL') query.category = category;
      if (priority && priority !== 'ALL') query.priority = priority;

      const notices = await Notice.find(query).sort({ createdAt: -1 });
      return res.json({ success: true, total: notices.length, data: notices });
    } catch (err) {
      console.error('MongoDB notices fetch error:', err.message);
    }
  }

  // Fallback to mock store
  let list = [...store.notices];
  if (category && category !== 'ALL') list = list.filter(n => n.category === category);
  if (priority && priority !== 'ALL') list = list.filter(n => n.priority === priority);

  res.json({ success: true, total: list.length, data: list });
});

// POST /api/notices - Publish notice
router.post('/', async (req, res) => {
  const { title, category, content, priority, author_name } = req.body;

  if (isMongoConnected()) {
    try {
      const notice = new Notice({
        title: title || 'Campus Announcement',
        category: category || 'General',
        content: content || '',
        priority: priority || 'medium',
        author: author_name || 'Academic Dean Office',
        likes: 0
      });
      await notice.save();
      return res.status(201).json({ success: true, message: 'Notice published', data: notice });
    } catch (err) {
      console.error('MongoDB notice create error:', err.message);
    }
  }

  const newNotice = {
    id: `not-${Date.now()}`,
    title: title || 'Campus Announcement',
    category: category || 'Academic',
    content: content || '',
    priority: priority || 'normal',
    author_name: author_name || 'Academic Dean Office',
    published_date: new Date().toISOString(),
    likes: 0
  };
  store.notices.unshift(newNotice);
  res.status(201).json({ success: true, message: 'Notice published to campus noticeboard', data: newNotice });
});

// POST /api/notices/:id/like - Like a notice
router.post('/:id/like', async (req, res) => {
  if (isMongoConnected()) {
    try {
      const notice = await Notice.findByIdAndUpdate(
        req.params.id,
        { $inc: { likes: 1 } },
        { new: true }
      );
      if (notice) return res.json({ success: true, likes: notice.likes });
    } catch (err) {
      console.error('MongoDB notice like error:', err.message);
    }
  }

  const notice = store.notices.find(n => n.id === req.params.id);
  if (notice) {
    notice.likes = (notice.likes || 0) + 1;
    return res.json({ success: true, likes: notice.likes });
  }
  res.status(404).json({ success: false, message: 'Notice not found' });
});

module.exports = router;
