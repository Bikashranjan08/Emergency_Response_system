const express = require('express');
const router = express.Router();
const { auth, authorize } = require('../middleware/auth');
const {
    createIncident,
    getIncidents,
    verifyIncident,
    rejectIncident,
    assignProvider,
    updateIncidentStatus,
    getNearbyProviders
} = require('../controllers/incidentController');

router.post('/', auth, authorize('USER'), createIncident);
router.get('/', auth, getIncidents);
router.patch('/:id/verify', auth, authorize('ADMIN'), verifyIncident);
router.patch('/:id/reject', auth, authorize('ADMIN'), rejectIncident);
router.patch('/:id/assign', auth, authorize('ADMIN'), assignProvider);
router.patch('/:id/status', auth, authorize('PROVIDER'), updateIncidentStatus);
router.get('/:id/nearby-providers', auth, authorize('ADMIN'), getNearbyProviders);

module.exports = router;
