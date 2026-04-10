import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import api from '../../services/api';
import Navbar from '../../components/Navbar';
import MapComponent, { ICONS } from '../../components/MapComponent';
import toast from 'react-hot-toast';
import {
    ShieldAlert, Ambulance, Flame, Phone,
    MapPin, Clock, CheckCircle2, XCircle, Plus,
    AlertTriangle, Navigation, Crosshair, PencilLine,
    ArrowRight, Truck, Flag, Eye, LocateFixed
} from 'lucide-react';

const CitizenDashboard = () => {
    const { user } = useAuth();
    const { socket } = useSocket();
    const [incidents, setIncidents] = useState([]);
    const [activeIncidents, setActiveIncidents] = useState([]);
    const [userLocation, setUserLocation] = useState(null);
    const [providerLocations, setProviderLocations] = useState({});
    const [loading, setLoading] = useState(false);
    const [gpsLoading, setGpsLoading] = useState(false);

    // SOS flow state
    const [selectedService, setSelectedService] = useState(null);
    const [showLocationModal, setShowLocationModal] = useState(false);
    const [locationMode, setLocationMode] = useState(null); // 'gps' | 'manual'
    const [manualAddress, setManualAddress] = useState('');
    const [manualLat, setManualLat] = useState('');
    const [manualLng, setManualLng] = useState('');
    const [pickedLocation, setPickedLocation] = useState(null);

    // Try to get GPS on mount (non-blocking)
    useEffect(() => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (pos) => setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
                () => console.log('GPS not available initially'),
                { enableHighAccuracy: true, timeout: 8000 }
            );
        }
    }, []);

    // Fetch incidents
    const fetchIncidents = useCallback(async () => {
        try {
            const res = await api.get('/incidents');
            setIncidents(res.data.incidents);
            const active = res.data.incidents.filter(i =>
                !['COMPLETED', 'REJECTED'].includes(i.status)
            );
            setActiveIncidents(active);
        } catch (err) {
            console.error('Failed to fetch incidents:', err);
        }
    }, []);

    useEffect(() => { fetchIncidents(); }, [fetchIncidents]);

    // Socket listeners
    useEffect(() => {
        if (!socket) return;

        socket.on('incident-updated', (incident) => {
            setIncidents(prev => prev.map(i => i._id === incident._id ? incident : i));
            setActiveIncidents(prev => {
                const updated = prev.map(i => i._id === incident._id ? incident : i);
                if (['COMPLETED', 'REJECTED'].includes(incident.status)) {
                    return updated.filter(i => i._id !== incident._id);
                }
                return updated;
            });
            const statusMessages = {
                'VERIFIED': '✅ Emergency verified by dispatch.',
                'DISPATCHED': '🚨 Responder dispatched to your location!',
                'ACCEPTED': '✅ Responder accepted the mission.',
                'EN_ROUTE': '🚗 Responder is en route!',
                'ARRIVED': '🎉 Responder has arrived!',
                'COMPLETED': '✅ Emergency resolved. Stay safe!',
                'REJECTED': '❌ Request was rejected.',
            };
            if (statusMessages[incident.status]) {
                toast(statusMessages[incident.status], { duration: 5000 });
            }
        });

        socket.on('provider-location', (data) => {
            setProviderLocations(prev => ({
                ...prev,
                [data.incidentId || data.providerId]: { lat: data.lat, lng: data.lng }
            }));
        });

        return () => {
            socket.off('incident-updated');
            socket.off('provider-location');
        };
    }, [socket]);

    // Join incident rooms
    useEffect(() => {
        if (!socket || activeIncidents.length === 0) return;
        activeIncidents.forEach(inc => socket.emit('join-incident', inc._id));
        return () => activeIncidents.forEach(inc => socket.emit('leave-incident', inc._id));
    }, [socket, activeIncidents.map(i => i._id).join(',')]);

    // --- SOS FLOW ---

    const handleServiceSelect = (type) => {
        setSelectedService(type);
        setShowLocationModal(true);
        setLocationMode(null);
        setPickedLocation(null);
        setManualAddress('');
        setManualLat('');
        setManualLng('');
    };

    const handleGPSFetch = () => {
        setLocationMode('gps');
        setGpsLoading(true);
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (pos) => {
                    const loc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
                    setPickedLocation(loc);
                    setUserLocation(loc);
                    setGpsLoading(false);
                    toast.success('📍 GPS location captured!');
                },
                (err) => {
                    toast.error('GPS failed. Please enter location manually.');
                    setLocationMode('manual');
                    setGpsLoading(false);
                },
                { enableHighAccuracy: true, timeout: 10000 }
            );
        } else {
            toast.error('GPS not supported on this device.');
            setLocationMode('manual');
            setGpsLoading(false);
        }
    };

    const handleManualLocation = () => {
        const lat = parseFloat(manualLat);
        const lng = parseFloat(manualLng);
        if (isNaN(lat) || isNaN(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
            toast.error('Please enter valid coordinates (Lat: -90 to 90, Lng: -180 to 180).');
            return;
        }
        setPickedLocation({ lat, lng, address: manualAddress || 'Manually entered location' });
        toast.success('📍 Location set successfully!');
    };

    const handleSubmitSOS = async () => {
        if (!pickedLocation) {
            toast.error('Please select a location first.');
            return;
        }
        setLoading(true);
        try {
            const res = await api.post('/incidents', {
                type: selectedService,
                lat: pickedLocation.lat,
                lng: pickedLocation.lng
            });
            setActiveIncidents(prev => [res.data.incident, ...prev]);
            setIncidents(prev => [res.data.incident, ...prev]);
            toast.success(`🚨 ${selectedService} request sent! Help is on the way.`);
            setShowLocationModal(false);
            setSelectedService(null);
            setPickedLocation(null);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to send SOS');
        } finally {
            setLoading(false);
        }
    };

    // ETA calculator
    const getETA = (incidentLocation, provLoc) => {
        if (!incidentLocation || !provLoc) return null;
        const R = 6371;
        const dLat = (provLoc.lat - incidentLocation.lat) * Math.PI / 180;
        const dLng = (provLoc.lng - incidentLocation.lng) * Math.PI / 180;
        const a = Math.sin(dLat / 2) ** 2 + Math.cos(incidentLocation.lat * Math.PI / 180) * Math.cos(provLoc.lat * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
        const dist = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        const etaMins = Math.max(1, Math.round((dist / 40) * 60));
        return { distance: dist.toFixed(2), eta: etaMins };
    };

    const sosButtons = [
        { type: 'POLICE', label: 'Police', emoji: '🚔', color: 'from-blue-600 to-blue-800', glow: 'glow-blue', border: 'border-blue-500/30' },
        { type: 'AMBULANCE', label: 'Ambulance', emoji: '🚑', color: 'from-red-600 to-red-800', glow: 'glow-red', border: 'border-red-500/30' },
        { type: 'FIRE', label: 'Fire Brigade', emoji: '🚒', color: 'from-amber-600 to-amber-800', glow: 'glow-amber', border: 'border-amber-500/30' },
    ];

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

    const statusSteps = ['PENDING', 'VERIFIED', 'DISPATCHED', 'ACCEPTED', 'EN_ROUTE', 'ARRIVED', 'COMPLETED'];

    const getServiceEmoji = (type) => type === 'POLICE' ? '🚔' : type === 'AMBULANCE' ? '🚑' : '🚒';

    return (
        <div className="min-h-screen bg-dark-900">
            <Navbar />
            <div className="max-w-6xl mx-auto px-4 py-6">
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h1 className="text-2xl font-bold text-white">Emergency Dashboard</h1>
                        <p className="text-gray-400 mt-1">Hello {user?.name}, request emergency services below.</p>
                    </div>
                    {activeIncidents.length > 0 && (
                        <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-emergency-red/10 border border-emergency-red/20">
                            <span className="w-2 h-2 bg-emergency-red rounded-full animate-pulse"></span>
                            <span className="text-emergency-red text-sm font-semibold">
                                {activeIncidents.length} Active
                            </span>
                        </div>
                    )}
                </div>

                {/* === ACTIVE INCIDENTS (LIVE TRACKING) === */}
                {activeIncidents.length > 0 && (
                    <div className="space-y-4 mb-8">
                        {activeIncidents.map(inc => {
                            const provLoc = providerLocations[inc._id] || providerLocations[inc.providerId?._id];
                            const eta = getETA(inc.location, provLoc);
                            const isTracking = ['DISPATCHED', 'ACCEPTED', 'EN_ROUTE', 'ARRIVED'].includes(inc.status);
                            const currentStepIdx = statusSteps.indexOf(inc.status);

                            // Build map markers for this incident
                            const markers = [];
                            if (inc.location) {
                                markers.push({
                                    id: `user-${inc._id}`, lat: inc.location.lat, lng: inc.location.lng,
                                    icon: ICONS.user, popup: { title: 'Your Location', subtitle: inc.location.address }
                                });
                            }
                            if (provLoc && isTracking) {
                                markers.push({
                                    id: `prov-${inc._id}`, lat: provLoc.lat, lng: provLoc.lng,
                                    icon: ICONS[inc.type.toLowerCase()] || ICONS.provider,
                                    popup: { title: 'Responder', subtitle: eta ? `~${eta.eta} min away` : 'Tracking...' }
                                });
                            }

                            return (
                                <div key={inc._id} className="glass rounded-2xl overflow-hidden border-l-4 border-emergency-red animate-slide-in">
                                    {/* Incident Header */}
                                    <div className="p-5">
                                        <div className="flex items-start justify-between gap-4 flex-wrap">
                                            <div className="flex items-center gap-3">
                                                <span className="text-3xl">{getServiceEmoji(inc.type)}</span>
                                                <div>
                                                    <div className="flex items-center gap-2">
                                                        <h2 className="text-lg font-bold text-white">{inc.type} Emergency</h2>
                                                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${getStatusColor(inc.status)}`}>
                                                            {inc.status.replace('_', ' ')}
                                                        </span>
                                                    </div>
                                                    <p className="text-gray-400 text-sm mt-0.5">{inc.location?.address}</p>
                                                    {inc.providerId?.userId && (
                                                        <p className="text-gray-300 text-sm mt-1 flex items-center gap-1.5">
                                                            <Phone className="w-3.5 h-3.5 text-emerald-400" />
                                                            {inc.providerId.userId.name} — {inc.providerId.userId.phone || 'No phone'}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>

                                            {/* ETA Card */}
                                            {eta && isTracking && (
                                                <div className="glass rounded-xl px-5 py-3 text-center min-w-[100px]">
                                                    <p className="text-3xl font-black text-white leading-none">
                                                        {eta.eta}
                                                    </p>
                                                    <p className="text-xs text-gray-400 font-medium mt-1">min ETA</p>
                                                    <p className="text-[10px] text-gray-500">{eta.distance} km</p>
                                                </div>
                                            )}
                                        </div>

                                        {/* Status Progress Bar */}
                                        <div className="mt-4 flex items-center gap-1 overflow-x-auto pb-1">
                                            {statusSteps.filter(s => s !== 'REJECTED').map((step, i) => {
                                                const isDone = currentStepIdx > i;
                                                const isCurrent = currentStepIdx === i;
                                                return (
                                                    <div key={step} className="flex items-center gap-1 flex-shrink-0">
                                                        <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-all ${isDone ? 'bg-emerald-500 text-white' :
                                                                isCurrent ? 'bg-emergency-red text-white animate-pulse' :
                                                                    'bg-dark-600 text-gray-500'
                                                            }`}>
                                                            {isDone ? '✓' : i + 1}
                                                        </div>
                                                        <span className={`text-[10px] font-medium whitespace-nowrap ${isDone ? 'text-emerald-400' : isCurrent ? 'text-white' : 'text-gray-600'
                                                            }`}>
                                                            {step.replace('_', ' ')}
                                                        </span>
                                                        {i < statusSteps.length - 2 && (
                                                            <div className={`w-4 h-0.5 flex-shrink-0 ${isDone ? 'bg-emerald-500' : 'bg-dark-600'}`}></div>
                                                        )}
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>

                                    {/* Live Tracking Map */}
                                    {isTracking && (
                                        <div className="border-t border-dark-600/50">
                                            <div className="px-5 py-3 flex items-center justify-between">
                                                <div className="flex items-center gap-2">
                                                    <Navigation className="w-4 h-4 text-emerald-400 animate-pulse" />
                                                    <span className="text-sm font-medium text-emerald-400">Live Tracking</span>
                                                </div>
                                                {eta && (
                                                    <span className="text-xs text-gray-400">
                                                        Responder is {eta.distance} km away • ~{eta.eta} min
                                                    </span>
                                                )}
                                            </div>
                                            <MapComponent
                                                center={inc.location ? [inc.location.lat, inc.location.lng] : [20.5937, 78.9629]}
                                                zoom={14}
                                                markers={markers}
                                                style={{ height: '320px', borderRadius: '0 0 16px 16px' }}
                                            />
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}

                {/* === SOS BUTTONS (Always visible) === */}
                <div className="mb-8">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                            <AlertTriangle className="w-5 h-5 text-emergency-red" />
                            Request Emergency Service
                        </h2>
                        {activeIncidents.length > 0 && (
                            <span className="text-xs text-gray-500">You can request additional services</span>
                        )}
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {sosButtons.map(btn => {
                            const hasActive = activeIncidents.some(i => i.type === btn.type);
                            return (
                                <button
                                    key={btn.type}
                                    id={`sos-${btn.type.toLowerCase()}`}
                                    onClick={() => handleServiceSelect(btn.type)}
                                    disabled={loading || hasActive}
                                    className={`relative p-6 rounded-2xl bg-gradient-to-br ${btn.color} ${btn.glow} hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100 group`}
                                >
                                    <div className="absolute inset-0 rounded-2xl bg-white/0 group-hover:bg-white/5 transition-all"></div>
                                    <div className="relative flex flex-col items-center gap-2">
                                        <span className="text-5xl">{btn.emoji}</span>
                                        <span className="text-lg font-bold text-white">{btn.label}</span>
                                        <span className="text-xs text-white/60">
                                            {hasActive ? '⏳ Already requested' : 'Tap to request'}
                                        </span>
                                    </div>
                                    {hasActive && (
                                        <div className="absolute top-3 right-3">
                                            <span className="w-3 h-3 bg-emerald-400 rounded-full block animate-pulse"></span>
                                        </div>
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Incident History */}
                <div className="glass rounded-2xl p-6">
                    <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                        <Clock className="w-5 h-5 text-gray-400" />
                        Incident History
                    </h3>
                    {incidents.filter(i => ['COMPLETED', 'REJECTED'].includes(i.status)).length === 0 ? (
                        <p className="text-gray-500 text-center py-8">No past incidents. Stay safe! 🛡️</p>
                    ) : (
                        <div className="space-y-3">
                            {incidents.filter(i => ['COMPLETED', 'REJECTED'].includes(i.status)).map(inc => (
                                <div key={inc._id} className="flex items-center justify-between p-4 bg-dark-800 rounded-xl">
                                    <div className="flex items-center gap-3">
                                        <span className="text-2xl">{getServiceEmoji(inc.type)}</span>
                                        <div>
                                            <p className="text-white font-medium">{inc.type}</p>
                                            <p className="text-gray-500 text-xs">{new Date(inc.createdAt).toLocaleString()}</p>
                                        </div>
                                    </div>
                                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(inc.status)}`}>
                                        {inc.status === 'COMPLETED' ? '✅ Resolved' : '❌ Rejected'}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* === LOCATION MODAL === */}
            {showLocationModal && selectedService && (
                <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="glass rounded-2xl p-6 max-w-lg w-full animate-slide-in max-h-[90vh] overflow-y-auto">
                        {/* Modal Header */}
                        <div className="flex items-center justify-between mb-5">
                            <div className="flex items-center gap-3">
                                <span className="text-3xl">{getServiceEmoji(selectedService)}</span>
                                <div>
                                    <h2 className="text-xl font-bold text-white">{selectedService} Request</h2>
                                    <p className="text-gray-400 text-sm">Set your emergency location</p>
                                </div>
                            </div>
                            <button
                                onClick={() => { setShowLocationModal(false); setSelectedService(null); }}
                                className="text-gray-400 hover:text-white transition-colors"
                            >
                                <XCircle className="w-6 h-6" />
                            </button>
                        </div>

                        {/* Location Method Selection */}
                        {!locationMode && !pickedLocation && (
                            <div className="space-y-3">
                                <p className="text-gray-300 text-sm font-medium mb-2">How would you like to set your location?</p>

                                {/* GPS Option */}
                                <button
                                    onClick={handleGPSFetch}
                                    className="w-full flex items-center gap-4 p-4 bg-dark-800 border-2 border-dark-500 rounded-xl hover:border-emerald-500/50 transition-all group text-left"
                                >
                                    <div className="w-12 h-12 rounded-xl bg-emerald-500/20 flex items-center justify-center flex-shrink-0 group-hover:bg-emerald-500/30 transition-colors">
                                        <Crosshair className="w-6 h-6 text-emerald-400" />
                                    </div>
                                    <div>
                                        <p className="text-white font-semibold">Use GPS Location</p>
                                        <p className="text-gray-400 text-xs mt-0.5">Automatically detect your current position via device GPS</p>
                                    </div>
                                    <ArrowRight className="w-5 h-5 text-gray-500 ml-auto group-hover:text-emerald-400 transition-colors" />
                                </button>

                                {/* Manual Option */}
                                <button
                                    onClick={() => setLocationMode('manual')}
                                    className="w-full flex items-center gap-4 p-4 bg-dark-800 border-2 border-dark-500 rounded-xl hover:border-blue-500/50 transition-all group text-left"
                                >
                                    <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center flex-shrink-0 group-hover:bg-blue-500/30 transition-colors">
                                        <PencilLine className="w-6 h-6 text-blue-400" />
                                    </div>
                                    <div>
                                        <p className="text-white font-semibold">Enter Manually</p>
                                        <p className="text-gray-400 text-xs mt-0.5">Type in your address or coordinates</p>
                                    </div>
                                    <ArrowRight className="w-5 h-5 text-gray-500 ml-auto group-hover:text-blue-400 transition-colors" />
                                </button>
                            </div>
                        )}

                        {/* GPS Loading */}
                        {locationMode === 'gps' && gpsLoading && (
                            <div className="text-center py-8">
                                <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                                <p className="text-gray-300 font-medium">Detecting your location...</p>
                                <p className="text-gray-500 text-sm mt-1">Please allow location access if prompted</p>
                            </div>
                        )}

                        {/* Manual Entry Form */}
                        {locationMode === 'manual' && !pickedLocation && (
                            <div className="space-y-4 animate-slide-in">
                                <div className="flex items-center gap-2 mb-2">
                                    <PencilLine className="w-4 h-4 text-blue-400" />
                                    <p className="text-gray-300 text-sm font-medium">Enter Coordinates</p>
                                    <button
                                        onClick={() => setLocationMode(null)}
                                        className="ml-auto text-xs text-gray-500 hover:text-white transition-colors"
                                    >
                                        ← Back
                                    </button>
                                </div>
                                <div>
                                    <label className="block text-xs text-gray-400 mb-1">Address (optional)</label>
                                    <input
                                        type="text"
                                        value={manualAddress}
                                        onChange={(e) => setManualAddress(e.target.value)}
                                        placeholder="e.g. 123 Main Street, New Delhi"
                                        className="w-full px-4 py-2.5 bg-dark-800 border border-dark-500 rounded-xl text-white placeholder-gray-500 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none text-sm"
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-xs text-gray-400 mb-1">Latitude *</label>
                                        <input
                                            type="number"
                                            step="any"
                                            value={manualLat}
                                            onChange={(e) => setManualLat(e.target.value)}
                                            placeholder="28.6139"
                                            className="w-full px-4 py-2.5 bg-dark-800 border border-dark-500 rounded-xl text-white placeholder-gray-500 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none text-sm"
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs text-gray-400 mb-1">Longitude *</label>
                                        <input
                                            type="number"
                                            step="any"
                                            value={manualLng}
                                            onChange={(e) => setManualLng(e.target.value)}
                                            placeholder="77.2090"
                                            className="w-full px-4 py-2.5 bg-dark-800 border border-dark-500 rounded-xl text-white placeholder-gray-500 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none text-sm"
                                            required
                                        />
                                    </div>
                                </div>
                                <button
                                    onClick={handleManualLocation}
                                    disabled={!manualLat || !manualLng}
                                    className="w-full py-2.5 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-semibold rounded-xl flex items-center justify-center gap-2 disabled:opacity-50 hover:from-blue-500 hover:to-blue-600 transition-all text-sm"
                                >
                                    <MapPin className="w-4 h-4" />
                                    Confirm Location
                                </button>
                            </div>
                        )}

                        {/* Location Confirmed — Map Preview + Send */}
                        {pickedLocation && (
                            <div className="space-y-4 animate-slide-in">
                                <div className="flex items-center gap-2">
                                    <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                                    <p className="text-emerald-400 font-semibold text-sm">Location Set</p>
                                    <button
                                        onClick={() => { setPickedLocation(null); setLocationMode(null); }}
                                        className="ml-auto text-xs text-gray-500 hover:text-white transition-colors underline"
                                    >
                                        Change
                                    </button>
                                </div>

                                <div className="p-3 bg-dark-800 rounded-xl">
                                    <p className="text-white text-sm font-medium flex items-center gap-1.5">
                                        <LocateFixed className="w-4 h-4 text-emergency-red" />
                                        {pickedLocation.address || `${pickedLocation.lat.toFixed(4)}, ${pickedLocation.lng.toFixed(4)}`}
                                    </p>
                                </div>

                                <MapComponent
                                    center={[pickedLocation.lat, pickedLocation.lng]}
                                    zoom={15}
                                    markers={[{
                                        id: 'picked', lat: pickedLocation.lat, lng: pickedLocation.lng,
                                        icon: ICONS.user, popup: { title: 'Emergency Location' }
                                    }]}
                                    style={{ height: '200px' }}
                                />

                                <button
                                    id="submit-sos"
                                    onClick={handleSubmitSOS}
                                    disabled={loading}
                                    className="w-full py-3.5 bg-gradient-to-r from-emergency-red to-red-700 hover:from-red-600 hover:to-red-800 text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-all disabled:opacity-50 glow-red text-lg"
                                >
                                    {loading ? (
                                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                    ) : (
                                        <>
                                            🚨 Send {selectedService} Alert
                                            <ArrowRight className="w-5 h-5" />
                                        </>
                                    )}
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default CitizenDashboard;
