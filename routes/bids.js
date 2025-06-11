const express = require('express');
const router = express.Router();
const bidController = require('../controllers/bidController');
const auth = require('../middleware/auth');
const { requireRole } = require('../middleware/roles');

// Place a bid (buyer only)
router.post('/', auth, requireRole('buyer'), bidController.placeBid);

// Get all bids for a crop
router.get('/crop/:cropId', bidController.getBidsForCrop);

module.exports = router;