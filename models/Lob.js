const { mongoose } = require('../db');
const Schema = mongoose.Schema;
const LobSchema = new Schema({ category_name: String }, { timestamps: true });
module.exports = mongoose.model('Lob', LobSchema);
