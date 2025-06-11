const express = require('express');
const router = express.Router();
const cropController = require('../controllers/cropController');
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');
const { requireRole } = require('../middleware/roles');

// Add crop (farmer only)
router.post('/', auth, requireRole('farmer'), upload.single('image'), cropController.createCrop);

// Get all crops
router.get('/', cropController.getCrops);

// Get a single crop by ID
router.get('/:id', cropController.getCrop);

// ...existing code...

// Close bidding (farmer only)
router.patch('/:id/close', auth, requireRole('farmer'), cropController.closeBidding);

router.put('/:cropId', auth, cropController.updateCrop);

module.exports = router;

