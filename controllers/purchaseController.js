const Crop = require('../models/Crop');
const Bid = require('../models/Bid');
const Purchase = require('../models/Purchase');
const Razorpay = require('razorpay');
const User = require('../models/User');
const generateToken=require('../utils/generateToken.js')
// Buyer confirms purchase of a crop they've won
// exports.purchaseCrop = async (req, res) => {
//   try {
//     const { cropId } = req.body;
//     const buyerId = req.user.userId;

//     const crop = await Crop.findById(cropId).populate('winningBid');
//     if (!crop) return res.status(404).json({ message: "Crop not found" });

//     if (crop.status !== 'closed')
//       return res.status(400).json({ message: "Crop is not ready for purchase" });

//     if (!crop.winningBid)
//       return res.status(400).json({ message: "No winning bid found for this crop" });

//     // Only the winning buyer can buy
//     if (crop.winningBid.buyer.toString() !== buyerId)
//       return res.status(403).json({ message: "You are not the winning bidder" });

//     // Prevent double buy
//     if (crop.status === 'sold')
//       return res.status(400).json({ message: "Crop already sold" });

//     // Create purchase
//     const purchase = new Purchase({
//       crop: crop._id,
//       buyer: buyerId,
//       bid: crop.winningBid._id
//     });
//     await purchase.save();

//     // Update crop as sold
//     crop.status = 'sold';
//     await crop.save();

//     res.status(201).json({ message: "Purchase successful", purchase });
//   } catch (err) {
//     console.error("Purchase error:", err);
//     res.status(500).json({ message: "Server error" });
//   }
// };


const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
});

let id =0

exports.purchaseCrop = async (req, res) => {
  try {
    const { cropId } = req.body;
    const buyerId = req.user.userId;

    const crop = await Crop.findById(cropId).populate('winningBid');
    if (!crop) return res.status(404).json({ message: "Crop not found" });

    if (crop.status !== 'closed')
      return res.status(400).json({ message: "Crop is not ready for purchase" });

    if (!crop.winningBid)
      return res.status(400).json({ message: "No winning bid found for this crop" });

    // Only the winning buyer can buy
    if (crop.winningBid.buyer.toString() !== buyerId)
      return res.status(403).json({ message: "You are not the winning bidder" });

    // Prevent double buy
    if (crop.status === 'sold')
      return res.status(400).json({ message: "Crop already sold" });

    // Fetch buyer details for link (assuming User model has name/email/phone)
    const buyer = await User.findById(buyerId);
    if (!buyer) return res.status(404).json({ message: "Buyer not found" });

    const amount = crop.winningBid.amount || crop.startingPrice;


    const paymentLinkOptions = {
      amount: amount * 100, // paisa
      currency: "INR",
      accept_partial: false,
      reference_id: `crop_buyer${id++}`,
      description: `Purchase of ${crop.name} by ${buyer.name}`,
      customer: {
        name: buyer.name,
        email: buyer.email,
      },
      notify: {
        sms: true,
        email: true
      },
      callback_method: "get"
    };

    const paymentLink = await razorpay.paymentLink.create(paymentLinkOptions);
       await Purchase.create({
      crop: crop._id,
      buyer: buyer._id,
      bid: crop.winningBid._id,
      paymentOrderId: paymentLink.id, // Razorpay payment link id
      amount: amount // This is the bid amount
    });
    return res.status(200).json({
      message: "Proceed to payment",
      paymentLink: paymentLink.short_url,
      paymentLinkId: paymentLink.id
    });
  } catch (err) {
    console.error("Purchase error:", err);
    res.status(500).json({ message: "Server error" });
  }
};


// Get buyer's purchase history
exports.getBuyerPurchases = async (req, res) => {
  try {
    const buyerId = req.user.userId;
    const purchases = await Purchase.find({ buyer: buyerId })
      .populate({
        path: 'crop',
        select: 'name imageUrl startingPrice currentPrice status',
        populate: { path: 'farmer', select: 'name email' }
      })
      .populate({
        path: 'bid',
        select: 'amount createdAt'
      })
      .sort({ purchasedAt: -1 });

    res.json(purchases);
  } catch (err) {
    console.error("Get buyer purchases error:", err);
    res.status(500).json({ message: "Server error" });
  }
};
exports.getFarmerSales = async (req, res) => {
  try {
    const farmerId = req.user.userId;
    console.log(farmerId)
    // Find purchases for crops owned by this farmer
    const purchases = await Purchase.find()
      .populate({
        path: 'crop',
        match: { farmer: farmerId },
        select: 'name imageUrl startingPrice currentPrice status'
      })
      .populate({
        path: 'bid',
        select: 'amount createdAt buyer',
        populate: { path: 'buyer', select: 'name email' }
      })
      .sort({ purchasedAt: -1 });

    // Filter out purchases where crop is null 
    const filtered = purchases.filter(p => p.crop);

    res.json(filtered);
  } catch (err) {
    console.error("Get farmer sales error:", err);
    res.status(500).json({ message: "Server error" });
  }
};