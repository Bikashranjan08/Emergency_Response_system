const mongoose = require('mongoose');

const providerSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true
    },
    serviceType: {
        type: String,
        enum: ['POLICE', 'AMBULANCE', 'FIRE'],
        required: [true, 'Service type is required']
    },
    status: {
        type: String,
        enum: ['ONLINE', 'OFFLINE', 'BUSY'],
        default: 'OFFLINE'
    },
    lastKnownLocation: {
        lat: { type: Number, default: 0 },
        lng: { type: Number, default: 0 }
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Provider', providerSchema);
