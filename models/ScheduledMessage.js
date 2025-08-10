const { mongoose } = require('../db');
const Schema = mongoose.Schema;
const ScheduledMessageSchema = new Schema({
  message: String,
  day: String, // YYYY-MM-DD
  time: String, // HH:mm
  runAt: Date,
  inserted: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('ScheduledMessage', ScheduledMessageSchema);
