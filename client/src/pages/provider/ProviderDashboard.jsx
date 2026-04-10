import { useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import api from '../../services/api';
import Navbar from '../../components/Navbar';
import MapComponent, { ICONS } from '../../components/MapComponent';
import toast from 'react-hot-toast';
import {
    Power, PowerOff, MapPin, Navigation,
    CheckCircle2, Truck, Flag, Clock,
    Phone, User, AlertTriangle
} from 'lucide-react';

const ProviderDashboard = () => {
    const { user } = useAuth();
    const { socket } = useSocket();
    const [providerData, setProviderData] = useState(null);
    const [activeIncident, setActiveIncident] = useState(null);
    const [incidents, setIncidents] = useState([]);
    const [isOnline, setIsOnline] = useState(false);
    const [currentLocation, setCurrentLocation] = useState(null);
    const [statusLoading, setStatusLoading] = useState(false);
    const locationInterval = useRef(null);

    // Fetch provider profile
    const fetchProfile = useCallback(async () => {
        try {
            const res = await api.get('/providers/me');
            setProviderData(res.data.provider);
            setIsOnline(res.data.provider.status === 'ONLINE' || res.data.provider.status === 'BUSY');
        } catch (err) {
            console.error('Failed to fetch profile:', err);
        }
    }, []);

    // Fetch incidents assigned to this provider
    const fetchIncidents = useCallback(async () => {
        try {
            const res = await api.get('/incidents');
            setIncidents(res.data.incidents);
            const active = res.data.incidents.find(i =>
                !['COMPLETED', 'REJECTED'].includes(i.status)
            );
            setActiveIncident(active || null);
        } catch (err) {
            console.error('Failed to fetch incidents:', err);
        }
    }, []);

    useEffect(() => {
        fetchProfile();
        fetchIncidents();
    }, [fetchProfile, fetchIncidents]);

    // Get current location
    useEffect(() => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (pos) => setCurrentLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
                () => setCurrentLocation({ lat: 28.6139, lng: 77.2090 }),
                { enableHighAccuracy: true }
            );
        }
    }, []);

    // Location telemetry stream (every 5 seconds when online)
    useEffect(() => {
        if (isOnline && socket) {
            const sendLocation = () => {
                if (navigator.geolocation) {
                    navigator.geolocation.getCurrentPosition(
                        (pos) => {
                            const loc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
                            setCurrentLocation(loc);
                            socket.emit('location-update', {
                                lat: loc.lat,
                                lng: loc.lng,
                                incidentId: activeIncident?._id || null
                            });
                        },
                        (err) => console.error('Geo error:', err),
                        { enableHighAccuracy: true }
                    );
                }
            };

            // Send immediately
            sendLocation();
            // Then every 5 seconds
            locationInterval.current = setInterval(sendLocation, 5000);

            return () => {
                if (locationInterval.current) clearInterval(locationInterval.current);
            };
        } else {
            if (locationInterval.current) clearInterval(locationInterval.current);
        }
    }, [isOnline, socket, activeIncident?._id]);

    // Socket listeners
    useEffect(() => {
        if (!socket) return;

        socket.on('incident-assigned', (incident) => {
            setActiveIncident(incident);
            setIncidents(prev => [incident, ...prev.filter(i => i._id !== incident._id)]);
            toast('🚨 New mission assigned!', {
                duration: 8000,
                style: { background: '#1a1a25', color: '#fff', border: '1px solid #DC2626' }
            });
        });

        socket.on('incident-status-update', (incident) => {
            if (activeIncident?._id === incident._id) {
                setActiveIncident(incident);
            }
            setIncidents(prev => prev.map(i => i._id === incident._id ? incident : i));
        });

        return () => {
            socket.off('incident-assigned');
            socket.off('incident-status-update');
        };
    }, [socket, activeIncident]);

    // Join incident room
    useEffect(() => {
        if (socket && activeIncident) {
            socket.emit('join-incident', activeIncident._id);
            return () => socket.emit('leave-incident', activeIncident._id);
        }
    }, [socket, activeIncident?._id]);

    // Toggle online/offline
    const toggleStatus = async () => {
        setStatusLoading(true);
        try {
            const newStatus = isOnline ? 'OFFLINE' : 'ONLINE';
            await api.patch('/providers/status', { status: newStatus });
            setIsOnline(!isOnline);

            // Also update location when going online
            if (newStatus === 'ONLINE' && currentLocation) {
                await api.patch('/providers/location', currentLocation);
            }

            toast.success(newStatus === 'ONLINE' ? '✅ You are now on duty' : '🔴 You are now off duty');
            fetchProfile();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to update status');
        } finally {
            setStatusLoading(false);
        }
    };

    // Update incident status
    const updateStatus = async (newStatus) => {
        if (!activeIncident) return;
        try {
            await api.patch(`/incidents/${activeIncident._id}/status`, { status: newStatus });
            toast.success(`Status updated to ${newStatus.replace('_', ' ')}`);
            fetchIncidents();
            if (newStatus === 'COMPLETED') {
                setActiveIncident(null);
                fetchProfile();
            }
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to update status');
        }
    };

    const statusWorkflow = [
        { from: 'DISPATCHED', to: 'ACCEPTED', label: 'Accept Mission', icon: CheckCircle2, color: 'from-emerald-600 to-emerald-700' },
        { from: 'ACCEPTED', to: 'EN_ROUTE', label: 'Start Route', icon: Truck, color: 'from-blue-600 to-blue-700' },
        { from: 'EN_ROUTE', to: 'ARRIVED', label: 'Mark Arrived', icon: Flag, color: 'from-amber-600 to-amber-700' },
        { from: 'ARRIVED', to: 'COMPLETED', label: 'Complete Mission', icon: CheckCircle2, color: 'from-green-600 to-green-700' },
    ];

    const getNextAction = () => {
        if (!activeIncident) return null;
        return statusWorkflow.find(s => s.from === activeIncident.status);
    };

    const nextAction = getNextAction();

    const getStatusColor = (status) => {
        const colors = {
            PENDING: 'bg-yellow-500/20 text-yellow-400',
            VERIFIED: 'bg-blue-500/20 text-blue-400',
            DISPATCHED: 'bg-purple-500/20 text-purple-400',
            ACCEPTED: 'bg-cyan-500/20 text-cyan-400',
            EN_ROUTE: 'bg-orange-500/20 text-orange-400',
            ARRIVED: 'bg-emerald-500/20 text-emerald-400',
            COMPLETED: 'bg-green-500/20 text-green-400',
            REJECTED: 'bg-red-500/20 text-red-400',
        };
        return colors[status] || 'bg-gray-500/20 text-gray-400';
    };

    // Map markers
    const mapMarkers = [];
    if (currentLocation) {
        mapMarkers.push({
            id: 'me',
            lat: currentLocation.lat,
            lng: currentLocation.lng,
            icon: ICONS.providerOnline,
            popup: { title: 'Your Location', subtitle: providerData?.serviceType }
        });
    }
    if (activeIncident) {
        mapMarkers.push({
            id: 'incident',
            lat: activeIncident.location.lat,
            lng: activeIncident.location.lng,
            icon: ICONS.user,
            popup: {
                title: activeIncident.userId?.name || 'Citizen',
                subtitle: activeIncident.location.address
            }
        });
    }

    return (
        <div className="min-h-screen bg-dark-900">
            <Navbar />
            <div className="max-w-4xl mx-auto px-4 py-6">
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h1 className="text-2xl font-bold text-white">Responder Dashboard</h1>
                        <p className="text-gray-400 mt-1">
                            {providerData?.serviceType || 'Provider'} Unit • {user?.name}
                        </p>
                    </div>
                    {/* Duty Toggle */}
                    <button
                        id="duty-toggle"
                        onClick={toggleStatus}
                        disabled={statusLoading || providerData?.status === 'BUSY'}
                        className={`flex items-center gap-3 px-6 py-3 rounded-2xl font-semibold transition-all disabled:opacity-50 ${isOnline
                                ? 'bg-emerald-500/20 text-emerald-400 border-2 border-emerald-500/50 glow-emerald'
                                : 'bg-dark-700 text-gray-400 border-2 border-dark-500 hover:border-gray-400'
                            }`}
                    >
                        {statusLoading ? (
                            <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
                        ) : isOnline ? (
                            <Power className="w-5 h-5" />
                        ) : (
                            <PowerOff className="w-5 h-5" />
                        )}
                        {isOnline ? 'ON DUTY' : 'OFF DUTY'}
                    </button>
                </div>

                {/* Active Mission */}
                {activeIncident && (
                    <div className="glass rounded-2xl p-6 mb-6 border-l-4 border-emergency-red animate-slide-in">
                        <div className="flex items-center gap-2 mb-4">
                            <AlertTriangle className="w-5 h-5 text-emergency-red animate-pulse" />
                            <h2 className="text-lg font-bold text-white">Active Mission</h2>
                            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(activeIncident.status)}`}>
                                {activeIncident.status.replace('_', ' ')}
                            </span>
                        </div>

                        {/* Mission Details */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                            <div className="flex items-center gap-3 p-3 bg-dark-800 rounded-xl">
                                <User className="w-5 h-5 text-blue-400" />
                                <div>
                                    <p className="text-white font-medium">{activeIncident.userId?.name || 'Citizen'}</p>
                                    <p className="text-gray-400 text-sm">{activeIncident.userId?.email}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 p-3 bg-dark-800 rounded-xl">
                                <Phone className="w-5 h-5 text-emerald-400" />
                                <div>
                                    <p className="text-white font-medium">{activeIncident.userId?.phone || 'N/A'}</p>
                                    <p className="text-gray-400 text-sm">Contact Number</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 p-3 bg-dark-800 rounded-xl md:col-span-2">
                                <MapPin className="w-5 h-5 text-emergency-red" />
                                <div>
                                    <p className="text-white font-medium">{activeIncident.type} Emergency</p>
                                    <p className="text-gray-400 text-sm">{activeIncident.location?.address}</p>
                                </div>
                            </div>
                        </div>

                        {/* Status Progression */}
                        <div className="flex items-center gap-2 mb-4 overflow-x-auto py-2">
                            {statusWorkflow.map((step, i) => {
                                const isDone = statusWorkflow.findIndex(s => s.from === activeIncident.status) > i ||
                                    activeIncident.status === 'COMPLETED';
                                const isCurrent = step.from === activeIncident.status;
                                return (
                                    <div key={step.to} className="flex items-center gap-2">
                                        <div className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap ${isDone ? 'bg-emerald-500/20 text-emerald-400' :
                                                isCurrent ? 'bg-blue-500/20 text-blue-400 animate-pulse' :
                                                    'bg-dark-700 text-gray-500'
                                            }`}>
                                            <step.icon className="w-3.5 h-3.5" />
                                            {step.label}
                                        </div>
                                        {i < statusWorkflow.length - 1 && (
                                            <div className={`w-6 h-0.5 ${isDone ? 'bg-emerald-500' : 'bg-dark-600'}`}></div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>

                        {/* Action Button */}
                        {nextAction && (
                            <button
                                id={`action-${nextAction.to.toLowerCase()}`}
                                onClick={() => updateStatus(nextAction.to)}
                                className={`w-full py-3 bg-gradient-to-r ${nextAction.color} text-white font-semibold rounded-xl flex items-center justify-center gap-2 hover:opacity-90 transition-all`}
                            >
                                <nextAction.icon className="w-5 h-5" />
                                {nextAction.label}
                            </button>
                        )}

                        {/* Map */}
                        <div className="mt-4">
                            <MapComponent
                                center={activeIncident ? [activeIncident.location.lat, activeIncident.location.lng] : [20.5937, 78.9629]}
                                zoom={14}
                                markers={mapMarkers}
                                style={{ height: '300px' }}
                            />
                        </div>
                    </div>
                )}

                {/* No Active Mission */}
                {!activeIncident && (
                    <div className="glass rounded-2xl p-12 mb-6 text-center">
                        <div className="text-6xl mb-4">
                            {providerData?.serviceType === 'POLICE' ? '🚔' : providerData?.serviceType === 'AMBULANCE' ? '🚑' : '🚒'}
                        </div>
                        <h2 className="text-xl font-semibold text-white mb-2">No Active Mission</h2>
                        <p className="text-gray-400">
                            {isOnline
                                ? 'You are on standby. A mission will be assigned by dispatch.'
                                : 'Toggle your duty status to start receiving missions.'
                            }
                        </p>
                    </div>
                )}

                {/* Current Location */}
                {currentLocation && !activeIncident && (
                    <div className="glass rounded-2xl p-4 mb-6">
                        <div className="flex items-center gap-2 mb-3">
                            <Navigation className="w-5 h-5 text-emerald-400" />
                            <h3 className="text-white font-semibold">Your Location</h3>
                            {isOnline && <span className="text-xs text-emerald-400 status-pulse">• Broadcasting</span>}
                        </div>
                        <MapComponent
                            center={[currentLocation.lat, currentLocation.lng]}
                            zoom={15}
                            markers={[{
                                id: 'me', lat: currentLocation.lat, lng: currentLocation.lng,
                                icon: ICONS.providerOnline, popup: { title: 'You are here' }
                            }]}
                            style={{ height: '250px' }}
                        />
                    </div>
                )}

                {/* Mission History */}
                <div className="glass rounded-2xl p-6">
                    <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                        <Clock className="w-5 h-5 text-gray-400" />
                        Mission History
                    </h3>
                    {incidents.filter(i => i.status === 'COMPLETED').length === 0 ? (
                        <p className="text-gray-500 text-center py-6">No completed missions yet</p>
                    ) : (
                        <div className="space-y-3">
                            {incidents.filter(i => i.status === 'COMPLETED').map(inc => (
                                <div key={inc._id} className="flex items-center justify-between p-4 bg-dark-800 rounded-xl">
                                    <div className="flex items-center gap-3">
                                        <span className="text-2xl">
                                            {inc.type === 'POLICE' ? '🚔' : inc.type === 'AMBULANCE' ? '🚑' : '🚒'}
                                        </span>
                                        <div>
                                            <p className="text-white font-medium">{inc.type} Emergency</p>
                                            <p className="text-gray-500 text-xs">{new Date(inc.createdAt).toLocaleString()}</p>
                                        </div>
                                    </div>
                                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-500/20 text-green-400">
                                        ✅ Completed
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ProviderDashboard;
