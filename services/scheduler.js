// services/scheduler.js
const ScheduledMessage = require('../models/ScheduledMessage');
const Message = require('../models/Message');
const moment = require('moment');

async function checkAndRun() {
  const now = new Date();
  // Find messages with runAt <= now and not inserted
  const pending = await ScheduledMessage.find({ inserted: false, runAt: { $lte: now } });
  for (const s of pending) {
    // Insert message into messages collection (or perform other action)
    await Message.create({ message: s.message });
    s.inserted = true;
    await s.save();
    console.log('Executed scheduled message:', s._id, s.message);
  }
}

function start(intervalMs = 60 * 1000) {
  // run immediately, then every minute
  checkAndRun().catch(console.error);
  setInterval(() => checkAndRun().catch(console.error), intervalMs);
}

module.exports = { start };
