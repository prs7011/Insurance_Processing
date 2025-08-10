const { mongoose } = require('../db');
const Schema = mongoose.Schema;
const PolicySchema = new Schema({
  policy_number: String,
  policy_start_date: Date,
  policy_end_date: Date,
  policy_mode: String,
  premium_amount: Number,
  premium_amount_written: Number,
  policy_type: String,
  agent: { type: Schema.Types.ObjectId, ref: 'Agent' },
  account: { type: Schema.Types.ObjectId, ref: 'Account' },
  lob: { type: Schema.Types.ObjectId, ref: 'Lob' },
  carrier: { type: Schema.Types.ObjectId, ref: 'Carrier' },
  user: { type: Schema.Types.ObjectId, ref: 'User' },
  hasActiveClientPolicy: Boolean
}, { timestamps: true });

module.exports = mongoose.model('Policy', PolicySchema);
