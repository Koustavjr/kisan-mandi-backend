const express = require('express');
const router = express.Router();
const purchaseController = require('../controllers/purchaseController');
const auth = require('../middleware/auth');
const { requireRole } = require('../middleware/roles');

// Buyer confirms purchase
router.post('/', auth, requireRole('buyer'), purchaseController.purchaseCrop);
router.get('/my-purchase', auth, requireRole('buyer'), purchaseController.getBuyerPurchases);
router.get('/sales',auth,requireRole('farmer'),purchaseController.getFarmerSales)
module.exports = router;