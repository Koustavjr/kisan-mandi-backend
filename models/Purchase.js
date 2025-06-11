const mongoose = require('mongoose');

// const purchaseSchema = new mongoose.Schema({
//   crop: { type: mongoose.Schema.Types.ObjectId, ref: 'Crop', required: true },
//   buyer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
//   bid: { type: mongoose.Schema.Types.ObjectId, ref: 'Bid', required: true },
//   purchasedAt: { type: Date, default: Date.now }
// });

const purchaseSchema = new mongoose.Schema({
  crop: { type: mongoose.Schema.Types.ObjectId, ref: 'Crop', required: true },
  buyer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  bid: { type: mongoose.Schema.Types.ObjectId, ref: 'Bid', required: true },
  paymentOrderId: { type: String },
  amount: { type: Number }
}, { timestamps: true });
module.exports = mongoose.model('Purchase', purchaseSchema);