// routes/schedule.js
const express = require('express');
const router = express.Router();
const ScheduledMessage = require('../models/ScheduledMessage');
const moment = require('moment');

router.post('/schedule', async (req, res) => {
  const { message, day, time } = req.body;
  if (!message || !day || !time) return res.status(400).json({ error: 'message, day and time required' });

  // compute runAt
  const runAt = moment(`${day} ${time}`, 'YYYY-MM-DD HH:mm').toDate();
  const doc = await ScheduledMessage.create({ message, day, time, runAt, inserted: false });
  res.json({ success: true, scheduled: doc });
});

module.exports = router;
