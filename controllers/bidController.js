const Bid = require('../models/Bid');
const Crop = require('../models/Crop');

// Buyer places a bid on a crop
exports.placeBid = async (req, res) => {
  try {
    const { cropId, amount } = req.body;
    const buyer = req.user.userId;

    if (!cropId || !amount) return res.status(400).json({ message: "Crop and amount required" });

    const crop = await Crop.findById(cropId);
    if (!crop) return res.status(404).json({ message: "Crop not found" });
    if (crop.status !== 'open') return res.status(400).json({ message: "Bidding is closed for this crop" });

    // Ensure bid is higher than currentPrice or startingPrice
    const minBid = crop.currentPrice > 0 ? crop.currentPrice : crop.startingPrice;
    if (amount <= minBid) return res.status(400).json({ message: `Bid must be higher than current price (${minBid})` });

    const bid = new Bid({
      crop: cropId,
      buyer,
      amount
    });
    await bid.save();

    // Update crop's currentPrice and winningBid
    crop.currentPrice = amount;
    crop.winningBid = bid._id;
    await crop.save();

    res.status(201).json({ message: "Bid placed successfully", bid });
  } catch (err) {
    console.error("Bid error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// Get all bids for a crop (optional, useful for displaying bid list)
exports.getBidsForCrop = async (req, res) => {
  try {
    const { cropId } = req.params;
    const bids = await Bid.find({ crop: cropId })
      .populate('buyer', 'name email')
      .sort({ amount: -1, createdAt: 1 });
    res.json(bids);
  } catch (err) {
    console.error("Get bids error:", err);
    res.status(500).json({ message: "Server error" });
  }
};