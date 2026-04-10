const Provider = require('../models/Provider');

// @desc    Get all providers (Admin)
// @route   GET /api/providers
exports.getProviders = async (req, res, next) => {
    try {
        const filter = {};
        if (req.query.serviceType) filter.serviceType = req.query.serviceType;
        if (req.query.status) filter.status = req.query.status;

        const providers = await Provider.find(filter)
            .populate('userId', 'name email phone');

        res.json({ success: true, providers });
    } catch (error) {
        next(error);
    }
};

// @desc    Get current provider profile
// @route   GET /api/providers/me
exports.getMyProfile = async (req, res, next) => {
    try {
        const provider = await Provider.findOne({ userId: req.user._id })
            .populate('userId', 'name email phone');

        if (!provider) {
            return res.status(404).json({ success: false, message: 'Provider profile not found.' });
        }

        res.json({ success: true, provider });
    } catch (error) {
        next(error);
    }
};

// @desc    Toggle provider status
// @route   PATCH /api/providers/status
exports.updateStatus = async (req, res, next) => {
    try {
        const { status } = req.body;
        if (!['ONLINE', 'OFFLINE'].includes(status)) {
            return res.status(400).json({ success: false, message: 'Invalid status. Use ONLINE or OFFLINE.' });
        }

        const provider = await Provider.findOne({ userId: req.user._id });
        if (!provider) {
            return res.status(404).json({ success: false, message: 'Provider profile not found.' });
        }

        // Don't allow going offline if busy
        if (provider.status === 'BUSY' && status === 'OFFLINE') {
            return res.status(400).json({ success: false, message: 'Cannot go offline while on an active mission.' });
        }

        provider.status = status;
        await provider.save();

        const populated = await Provider.findById(provider._id)
            .populate('userId', 'name email phone');

        // Notify admins of status change
        const io = req.app.get('io');
        if (io) {
            io.to('admins').emit('provider-status-change', populated);
        }

        res.json({ success: true, provider: populated });
    } catch (error) {
        next(error);
    }
};

// @desc    Update provider location
// @route   PATCH /api/providers/location
exports.updateLocation = async (req, res, next) => {
    try {
        const { lat, lng } = req.body;
        const provider = await Provider.findOneAndUpdate(
            { userId: req.user._id },
            { lastKnownLocation: { lat, lng } },
            { new: true }
        ).populate('userId', 'name email phone');

        if (!provider) {
            return res.status(404).json({ success: false, message: 'Provider profile not found.' });
        }

        res.json({ success: true, provider });
    } catch (error) {
        next(error);
    }
};
