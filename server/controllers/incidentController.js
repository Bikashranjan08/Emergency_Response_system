const Incident = require('../models/Incident');
const Provider = require('../models/Provider');
const axios = require('axios');
const { getDistance, estimateETA } = require('../utils/haversine');

// @desc    Create a new incident (SOS)
// @route   POST /api/incidents
exports.createIncident = async (req, res, next) => {
    try {
        const { type, lat, lng } = req.body;

        if (!type || lat === undefined || lng === undefined) {
            return res.status(400).json({ success: false, message: 'Type, latitude, and longitude are required.' });
        }

        // Reverse geocode address
        let address = 'Location captured';
        try {
            if (process.env.LOCATIONIQ_API_KEY && process.env.LOCATIONIQ_API_KEY !== 'pk.demo') {
                const geoRes = await axios.get(
                    `https://us1.locationiq.com/v1/reverse?key=${process.env.LOCATIONIQ_API_KEY}&lat=${lat}&lon=${lng}&format=json`
                );
                address = geoRes.data.display_name || address;
            }
        } catch (geoErr) {
            console.log('Geocoding failed, using default address:', geoErr.message);
        }

        const incident = await Incident.create({
            userId: req.user._id,
            type,
            location: { lat, lng, address }
        });

        const populated = await Incident.findById(incident._id).populate('userId', 'name email phone');

        // Emit new incident to admin room
        const io = req.app.get('io');
        if (io) {
            io.to('admins').emit('new-incident', populated);
        }

        res.status(201).json({ success: true, incident: populated });
    } catch (error) {
        next(error);
    }
};

// @desc    Get incidents
// @route   GET /api/incidents
exports.getIncidents = async (req, res, next) => {
    try {
        let filter = {};

        if (req.user.role === 'USER') {
            filter.userId = req.user._id;
        } else if (req.user.role === 'PROVIDER') {
            const provider = await Provider.findOne({ userId: req.user._id });
            if (provider) {
                filter.providerId = provider._id;
            }
        }
        // ADMIN sees all

        const incidents = await Incident.find(filter)
            .populate('userId', 'name email phone')
            .populate({
                path: 'providerId',
                populate: { path: 'userId', select: 'name email phone' }
            })
            .sort({ createdAt: -1 });

        res.json({ success: true, incidents });
    } catch (error) {
        next(error);
    }
};

// @desc    Verify incident
// @route   PATCH /api/incidents/:id/verify
exports.verifyIncident = async (req, res, next) => {
    try {
        const incident = await Incident.findById(req.params.id);
        if (!incident) {
            return res.status(404).json({ success: false, message: 'Incident not found.' });
        }
        if (incident.status !== 'PENDING') {
            return res.status(400).json({ success: false, message: 'Incident is not in PENDING state.' });
        }

        incident.status = 'VERIFIED';
        await incident.save();

        const populated = await Incident.findById(incident._id)
            .populate('userId', 'name email phone');

        const io = req.app.get('io');
        if (io) {
            io.to(`user_${incident.userId}`).emit('incident-updated', populated);
        }

        res.json({ success: true, incident: populated });
    } catch (error) {
        next(error);
    }
};

// @desc    Reject incident
// @route   PATCH /api/incidents/:id/reject
exports.rejectIncident = async (req, res, next) => {
    try {
        const incident = await Incident.findById(req.params.id);
        if (!incident) {
            return res.status(404).json({ success: false, message: 'Incident not found.' });
        }

        incident.status = 'REJECTED';
        await incident.save();

        const populated = await Incident.findById(incident._id)
            .populate('userId', 'name email phone');

        const io = req.app.get('io');
        if (io) {
            io.to(`user_${incident.userId}`).emit('incident-updated', populated);
        }

        res.json({ success: true, incident: populated });
    } catch (error) {
        next(error);
    }
};

// @desc    Assign provider to incident
// @route   PATCH /api/incidents/:id/assign
exports.assignProvider = async (req, res, next) => {
    try {
        const { providerId } = req.body;
        const incident = await Incident.findById(req.params.id);

        if (!incident) {
            return res.status(404).json({ success: false, message: 'Incident not found.' });
        }
        if (!['PENDING', 'VERIFIED'].includes(incident.status)) {
            return res.status(400).json({ success: false, message: 'Incident cannot be assigned in its current state.' });
        }

        const provider = await Provider.findById(providerId);
        if (!provider) {
            return res.status(404).json({ success: false, message: 'Provider not found.' });
        }

        incident.providerId = providerId;
        incident.status = 'DISPATCHED';
        await incident.save();

        // Set provider to BUSY
        provider.status = 'BUSY';
        await provider.save();

        const populated = await Incident.findById(incident._id)
            .populate('userId', 'name email phone')
            .populate({
                path: 'providerId',
                populate: { path: 'userId', select: 'name email phone' }
            });

        const io = req.app.get('io');
        if (io) {
            // Notify the provider
            io.to(`provider_${providerId}`).emit('incident-assigned', populated);
            // Notify the user
            io.to(`user_${incident.userId}`).emit('incident-updated', populated);
            // Notify admins
            io.to('admins').emit('incident-updated', populated);
            // Create incident room
            io.to(`provider_${providerId}`).socketsJoin(`incident_${incident._id}`);
        }

        res.json({ success: true, incident: populated });
    } catch (error) {
        next(error);
    }
};

// @desc    Update incident status (Provider workflow)
// @route   PATCH /api/incidents/:id/status
exports.updateIncidentStatus = async (req, res, next) => {
    try {
        const { status } = req.body;
        const validTransitions = {
            'DISPATCHED': ['ACCEPTED'],
            'ACCEPTED': ['EN_ROUTE'],
            'EN_ROUTE': ['ARRIVED'],
            'ARRIVED': ['COMPLETED']
        };

        const incident = await Incident.findById(req.params.id);
        if (!incident) {
            return res.status(404).json({ success: false, message: 'Incident not found.' });
        }

        const allowed = validTransitions[incident.status];
        if (!allowed || !allowed.includes(status)) {
            return res.status(400).json({
                success: false,
                message: `Cannot transition from ${incident.status} to ${status}.`
            });
        }

        incident.status = status;
        await incident.save();

        // If completed, free the provider
        if (status === 'COMPLETED' && incident.providerId) {
            await Provider.findByIdAndUpdate(incident.providerId, { status: 'ONLINE' });
        }

        const populated = await Incident.findById(incident._id)
            .populate('userId', 'name email phone')
            .populate({
                path: 'providerId',
                populate: { path: 'userId', select: 'name email phone' }
            });

        const io = req.app.get('io');
        if (io) {
            io.to(`incident_${incident._id}`).emit('incident-status-update', populated);
            io.to(`user_${incident.userId}`).emit('incident-updated', populated);
            io.to('admins').emit('incident-updated', populated);
        }

        res.json({ success: true, incident: populated });
    } catch (error) {
        next(error);
    }
};

// @desc    Get nearby providers (Haversine)
// @route   GET /api/incidents/:id/nearby-providers
exports.getNearbyProviders = async (req, res, next) => {
    try {
        const incident = await Incident.findById(req.params.id);
        if (!incident) {
            return res.status(404).json({ success: false, message: 'Incident not found.' });
        }

        const providers = await Provider.find({
            serviceType: incident.type,
            status: 'ONLINE'
        }).populate('userId', 'name email phone');

        const withDistance = providers.map(p => {
            const dist = getDistance(
                incident.location.lat, incident.location.lng,
                p.lastKnownLocation.lat, p.lastKnownLocation.lng
            );
            return {
                ...p.toObject(),
                distance: Math.round(dist * 100) / 100,
                eta: estimateETA(dist)
            };
        });

        // Sort by distance and return top 3
        withDistance.sort((a, b) => a.distance - b.distance);
        const nearest = withDistance.slice(0, 3);

        res.json({ success: true, providers: nearest });
    } catch (error) {
        next(error);
    }
};
