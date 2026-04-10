const express = require('express');
const router = express.Router();
const { auth, authorize } = require('../middleware/auth');
const {
    getProviders,
    getMyProfile,
    updateStatus,
    updateLocation
} = require('../controllers/providerController');

router.get('/', auth, authorize('ADMIN'), getProviders);
router.get('/me', auth, authorize('PROVIDER'), getMyProfile);
router.patch('/status', auth, authorize('PROVIDER'), updateStatus);
router.patch('/location', auth, authorize('PROVIDER'), updateLocation);

module.exports = router;
