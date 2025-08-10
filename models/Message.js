const { mongoose } = require('../db');
const Schema = mongoose.Schema;
const MessageSchema = new Schema({
  message: String,
  createdAt: { type: Date, default: Date.now }
});
module.exports = mongoose.model('Message', MessageSchema);
