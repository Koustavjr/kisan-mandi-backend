const mongoose = require('mongoose');

const cropSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: String,
  imageUrl: String,
  startingPrice: { type: Number, required: true },
  currentPrice: { type: Number, default: 0 },
  farmer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['open', 'closed', 'sold'], default: 'open' },
  winningBid: { type: mongoose.Schema.Types.ObjectId, ref: 'Bid' }
}, { timestamps: true });

module.exports = mongoose.model('Crop', cropSchema);