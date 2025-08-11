// routes/schedule.js
const express = require('express');
const router = express.Router();
const ScheduledMessage = require('../models/ScheduledMessage');
const moment = require('moment');

// POST /api/schedule-message
router.post('/schedule-message', async (req, res) => {
  try {
    const { message, day, time, runAt: runAtRaw, delayMinutes, allowPast } = req.body;

    if (!message) {
      return res.status(400).json({ error: 'Missing required field: message' });
    }

    let computedRunAt = null;

    // Case 1: runAt provided as absolute timestamp (ISO or any moment-parseable)
    if (runAtRaw) {
      const m = moment(runAtRaw);
      if (!m.isValid()) {
        return res.status(400).json({ error: 'Invalid runAt. Provide ISO timestamp, e.g. 2025-01-01T10:00:00Z' });
      }
      computedRunAt = m.toDate();
    } else if (typeof delayMinutes === 'number' && !isNaN(delayMinutes)) {
      // Case 2: delayMinutes provided
      computedRunAt = moment().add(delayMinutes, 'minutes').toDate();
    } else {
      // Case 3: day + time
      if (!day || !time) {
        return res.status(400).json({ 
          error: 'Missing scheduling fields. Provide either runAt, or delayMinutes, or both day and time.'
        });
      }
      if (!moment(day, 'YYYY-MM-DD', true).isValid()) {
        return res.status(400).json({ error: 'Invalid day format. Expected YYYY-MM-DD' });
      }
      if (!moment(time, 'HH:mm', true).isValid()) {
        return res.status(400).json({ error: 'Invalid time format. Expected HH:mm' });
      }
      computedRunAt = moment(`${day} ${time}`, 'YYYY-MM-DD HH:mm').toDate();
    }

    // Enforce future unless allowPast is true
    const now = new Date();
    if (!allowPast && computedRunAt <= now) {
      return res.status(400).json({ 
        error: 'Scheduled time must be in the future',
        hint: 'Use allowPast=true to accept past times (executes on next tick), or provide runAt/delayMinutes.'
      });
    }

    const doc = await ScheduledMessage.create({ 
      message,
      day: day || (computedRunAt ? moment(computedRunAt).format('YYYY-MM-DD') : undefined),
      time: time || (computedRunAt ? moment(computedRunAt).format('HH:mm') : undefined),
      runAt: computedRunAt,
      inserted: false 
    });

    res.status(201).json({ 
      success: true, 
      scheduled: doc,
      message: 'Message scheduled successfully'
    });
  } catch (error) {
    console.error('Error scheduling message:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      message: error.message 
    });
  }
});

// GET /api/schedule-message - Get all scheduled messages
router.get('/schedule-message', async (req, res) => {
  try {
    const messages = await ScheduledMessage.find().sort({ runAt: 1 });
    res.json({ 
      success: true, 
      messages,
      count: messages.length
    });
  } catch (error) {
    console.error('Error fetching scheduled messages:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      message: error.message 
    });
  }
});

// Keep the old route for backward compatibility
router.post('/schedule', async (req, res) => {
  const { message, day, time } = req.body;
  if (!message || !day || !time) return res.status(400).json({ error: 'message, day and time required' });

  // compute runAt
  const runAt = moment(`${day} ${time}`, 'YYYY-MM-DD HH:mm').toDate();
  const doc = await ScheduledMessage.create({ message, day, time, runAt, inserted: false });
  res.json({ success: true, scheduled: doc });
});

module.exports = router;
