// models/User.js
const { mongoose } = require('../db');
const Schema = mongoose.Schema;

const UserSchema = new Schema({
  firstname: String,
  email: String,
  gender: String,
  dob: Date,
  phone: String,
  address: String,
  city: String,
  state: String,
  zip: String,
  userType: String,
  primary: String,
  applicantId: String
}, { timestamps: true });

module.exports = mongoose.model('User', UserSchema);
