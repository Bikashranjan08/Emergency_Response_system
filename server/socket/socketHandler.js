const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Provider = require('../models/Provider');

const setupSocket = (io) => {
    // Authenticate socket connections
    io.use(async (socket, next) => {
        try {
            const token = socket.handshake.auth?.token;
            if (!token) {
                return next(new Error('Authentication required'));
            }

            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            const user = await User.findById(decoded.id);
            if (!user) {
                return next(new Error('User not found'));
            }

            socket.user = user;
            next();
        } catch (err) {
            next(new Error('Invalid token'));
        }
    });

    io.on('connection', async (socket) => {
        const user = socket.user;
        console.log(`🔌 Socket connected: ${user.name} (${user.role})`);

        // Join role-based rooms
        if (user.role === 'ADMIN') {
            socket.join('admins');
            console.log(`   → Joined: admins room`);
        }

        if (user.role === 'USER') {
            socket.join(`user_${user._id}`);
            console.log(`   → Joined: user_${user._id}`);
        }

        if (user.role === 'PROVIDER') {
            const provider = await Provider.findOne({ userId: user._id });
            if (provider) {
                socket.join(`provider_${provider._id}`);
                socket.providerId = provider._id;
                console.log(`   → Joined: provider_${provider._id}`);
            }
        }

        // Provider location update stream
        socket.on('location-update', async (data) => {
            try {
                const { lat, lng, incidentId } = data;

                // Update provider's last known location in DB
                if (socket.providerId) {
                    await Provider.findByIdAndUpdate(socket.providerId, {
                        lastKnownLocation: { lat, lng }
                    });

                    // Broadcast to admins
                    io.to('admins').emit('provider-location', {
                        providerId: socket.providerId,
                        lat,
                        lng
                    });

                    // If on active incident, broadcast to that incident room
                    if (incidentId) {
                        io.to(`incident_${incidentId}`).emit('provider-location', {
                            providerId: socket.providerId,
                            lat,
                            lng,
                            incidentId
                        });
                    }
                }
            } catch (err) {
                console.error('Location update error:', err.message);
            }
        });

        // Join incident room
        socket.on('join-incident', (incidentId) => {
            socket.join(`incident_${incidentId}`);
            console.log(`   → ${user.name} joined incident room: incident_${incidentId}`);
        });

        // Leave incident room
        socket.on('leave-incident', (incidentId) => {
            socket.leave(`incident_${incidentId}`);
        });

        // Handle disconnect
        socket.on('disconnect', async () => {
            console.log(`🔌 Socket disconnected: ${user.name}`);
        });
    });
};

module.exports = setupSocket;
