const { mongoose } = require('../db');
const Schema = mongoose.Schema;

const AgentSchema = new Schema({
  name: String,
  producer: String,
  agency_id: String,
  csr: String
}, { timestamps: true });

module.exports = mongoose.model('Agent', AgentSchema);
