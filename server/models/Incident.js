const mongoose = require('mongoose');

const incidentSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    providerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Provider',
        default: null
    },
    type: {
        type: String,
        enum: ['POLICE', 'AMBULANCE', 'FIRE'],
        required: [true, 'Incident type is required']
    },
    status: {
        type: String,
        enum: ['PENDING', 'VERIFIED', 'DISPATCHED', 'ACCEPTED', 'EN_ROUTE', 'ARRIVED', 'COMPLETED', 'REJECTED'],
        default: 'PENDING'
    },
    location: {
        lat: { type: Number, required: true },
        lng: { type: Number, required: true },
        address: { type: String, default: 'Fetching address...' }
    },
    notes: {
        type: String,
        default: ''
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Incident', incidentSchema);
