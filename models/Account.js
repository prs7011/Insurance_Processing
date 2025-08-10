const { mongoose } = require('../db');
const Schema = mongoose.Schema;

const AccountSchema = new Schema({
  account_name: String,
  account_type: String,
  phone: String,
  address: String,
  city: String,
  state: String,
  zip: String,
  linkedUser: { type: Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

module.exports = mongoose.model('Account', AccountSchema);
