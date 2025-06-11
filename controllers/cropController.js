const Crop = require('../models/Crop');

exports.createCrop = async (req, res) => {
  try {
    const { name, description, startingPrice } = req.body;

    if (!name || !startingPrice || !req.file) {
      return res.status(400).json({ message: "Name, starting price, and image are required" });
    }

    // Only farmers can add crops 
    const farmer = req.user.userId;

    const crop = new Crop({
      name,
      description,
      startingPrice,
      imageUrl: req.file.path,
      farmer
    });

    await crop.save();

    res.status(201).json({ message: "Crop listed successfully", crop });
  } catch (err) {
    console.error("Crop listing error:", err);
    res.status(500).json({ message: "Server error" });
  }
};



// Get all crops 
exports.getCrops = async (req, res) => {
  try {
    const { status } = req.query; // e.g., ?status=open
    const filter = {};
    if (status) filter.status = status;

    const crops = await Crop.find(filter)
      .populate('farmer', 'name email')
      .populate('winningBid')
      .sort({ createdAt: -1 });

    res.json(crops);
  } catch (err) {
    console.error("Fetch crops error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// Get details of a single crop
exports.getCrop = async (req, res) => {
  try {
    const crop = await Crop.findById(req.params.id)
      .populate('farmer', 'name email')
      .populate({
        path: 'winningBid',
        populate: { path: 'buyer', select: 'name email' }
      });

    if (!crop) return res.status(404).json({ message: "Crop not found" });
    res.json(crop);
  } catch (err) {
    console.error("Fetch crop error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.closeBidding = async (req, res) => {
  try {
    const { id } = req.params;
    const farmerId = req.user.userId;

    const crop = await Crop.findById(id);
    if (!crop) return res.status(404).json({ message: "Crop not found" });

    // Only the crop's owner can close bidding
    if (crop.farmer.toString() !== farmerId) {
      return res.status(403).json({ message: "You are not authorized to close bidding on this crop" });
    }

    if (crop.status !== 'open') {
      return res.status(400).json({ message: "Bidding is already closed or crop is sold" });
    }

    crop.status = 'closed';
    await crop.save();

    res.json({ message: "Bidding closed successfully", crop });
  } catch (err) {
    console.error("Close bidding error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.updateCrop = async (req, res) => {
  try {
    const { cropId } = req.params;
    const farmerId = req.user.userId;
    const updateFields = req.body;

    // Find the crop and check ownership
    const crop = await Crop.findById(cropId);
    if (!crop) return res.status(404).json({ message: "Crop not found" });

    if (crop.farmer.toString() !== farmerId) {
      return res.status(403).json({ message: "You are not authorized to edit this crop" });
    }

    // Only allow editing if crop is not already sold or closed (optional, but recommended)
    if (["sold", "closed"].includes(crop.status)) {
      return res.status(400).json({ message: "Cannot edit a closed or sold crop" });
    }

    // Update allowed fields (you might want to validate specific fields here)
    Object.keys(updateFields).forEach(field => {
      crop[field] = updateFields[field];
    });

    await crop.save();

    return res.json({ message: "Crop updated successfully", crop });
  } catch (err) {
    console.error("Update crop error:", err);
    res.status(500).json({ message: "Server error" });
  }
};