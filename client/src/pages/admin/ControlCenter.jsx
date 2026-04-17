import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import api from '../../services/api';
import Navbar from '../../components/Navbar';
import MapComponent, { ICONS } from '../../components/MapComponent';
import toast from 'react-hot-toast';
import {
    ShieldCheck, ShieldX, Users, MapPin,
    Clock, CheckCircle2, XCircle, Send,
    AlertTriangle, Filter, Eye, Navigation
} from 'lucide-react';

const ControlCenter = () => {
    const { user } = useAuth();
    const { socket } = useSocket();
    const [incidents, setIncidents] = useState([]);
    const [providers, setProviders] = useState([]);
    const [selectedIncident, setSelectedIncident] = useState(null);
    const [nearbyProviders, setNearbyProviders] = useState([]);
    const [showDispatch, setShowDispatch] = useState(false);
    const [filter, setFilter] = useState('ALL');
    const [providerLocations, setProviderLocations] = useState({});

    const fetchIncidents = useCallback(async () => {
        try {
            const res = await api.get('/incidents');
            setIncidents(res.data.incidents);
        } catch (err) {
            toast.error('Failed to fetch incidents');
        }
    }, []);

    const fetchProviders = useCallback(async () => {
        try {
            const res = await api.get('/providers');
            setProviders(res.data.providers);
        } catch (err) {
            console.error('Failed to fetch providers:', err);
        }
    }, []);

    useEffect(() => {
        fetchIncidents();
        fetchProviders();
    }, [fetchIncidents, fetchProviders]);

    // Socket listeners
    useEffect(() => {
        if (!socket) return;

        socket.on('new-incident', (incident) => {
            setIncidents(prev => [incident, ...prev]);
            toast('🚨 New Emergency Incoming!', {
                icon: '🔴',
                duration: 5000,
                style: { background: '#1a1a25', color: '#fff', border: '1px solid #DC2626' }
            });
        });

        socket.on('incident-updated', (incident) => {
            setIncidents(prev => prev.map(i => i._id === incident._id ? incident : i));
        });

        socket.on('provider-status-change', (provider) => {
            setProviders(prev => prev.map(p => p._id === provider._id ? provider : p));
        });

        socket.on('provider-location', (data) => {
            setProviderLocations(prev => ({
                ...prev,
                [data.providerId]: { lat: data.lat, lng: data.lng }
            }));
        });

        return () => {
            socket.off('new-incident');
            socket.off('incident-updated');
            socket.off('provider-status-change');
            socket.off('provider-location');
        };
    }, [socket]);

    const handleVerify = async (id) => {
        try {
            await api.patch(`/incidents/${id}/verify`);
            toast.success('Incident verified');
            fetchIncidents();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to verify');
        }
    };

    const handleReject = async (id) => {
        try {
            await api.patch(`/incidents/${id}/reject`);
            toast.success('Incident rejected');
            fetchIncidents();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to reject');
        }
    };

    const handleShowDispatch = async (incident) => {
        setSelectedIncident(incident);
        setShowDispatch(true);
        try {
            const res = await api.get(`/incidents/${incident._id}/nearby-providers`);
            setNearbyProviders(res.data.providers);
        } catch (err) {
            toast.error('Failed to find nearby providers');
            setNearbyProviders([]);
        }
    };

    const handleAssign = async (providerId) => {
        try {
            await api.patch(`/incidents/${selectedIncident._id}/assign`, { providerId });
            toast.success('Provider assigned successfully!');
            setShowDispatch(false);
            setSelectedIncident(null);
            fetchIncidents();
            fetchProviders();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to assign');
        }
    };

    // Filter incidents
    const filteredIncidents = incidents.filter(i => {
        if (filter === 'ALL') return true;
        return i.status === filter;
    });

    const getStatusColor = (status) => {
        const colors = {
            PENDING: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
            VERIFIED: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
            DISPATCHED: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
            ACCEPTED: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30',
            EN_ROUTE: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
            ARRIVED: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
            COMPLETED: 'bg-green-500/20 text-green-400 border-green-500/30',
            REJECTED: 'bg-red-500/20 text-red-400 border-red-500/30',
        };
        return colors[status] || 'bg-gray-500/20 text-gray-400';
    };

    const getProviderStatus = (status) => {
        const colors = {
            ONLINE: 'bg-emerald-500/20 text-emerald-400',
            OFFLINE: 'bg-gray-500/20 text-gray-400',
            BUSY: 'bg-orange-500/20 text-orange-400',
        };
        return colors[status] || 'bg-gray-500/20 text-gray-400';
    };

    // Build provider map markers
    const providerMarkers = providers
        .filter(p => p.status !== 'OFFLINE')
        .map(p => {
            const loc = providerLocations[p._id] || p.lastKnownLocation;
            return {
                id: p._id,
                lat: loc?.lat || 0,
                lng: loc?.lng || 0,
                icon: ICONS[p.serviceType?.toLowerCase()] || ICONS.providerOnline,
                popup: {
                    title: `${p.userId?.name || 'Provider'} (${p.serviceType})`,
                    subtitle: `Status: ${p.status}`
                }
            };
        })
        .filter(m => m.lat !== 0 && m.lng !== 0);

    // Build incident/victim map markers
    const incidentMarkers = incidents
        .filter(i => !['COMPLETED', 'REJECTED'].includes(i.status))
        .map(i => {
            return {
                id: `inc-${i._id}`,
                lat: i.location?.lat || 0,
                lng: i.location?.lng || 0,
                icon: ICONS.user,
                popup: {
                    title: `🆘 Victim: ${i.userId?.name || 'Citizen'}`,
                    subtitle: `Status: ${i.status} - ${i.type} Needed`
                }
            };
        })
        .filter(m => m.lat !== 0 && m.lng !== 0);

    const allMapMarkers = [...providerMarkers, ...incidentMarkers];

    // Stats
    const stats = {
        pending: incidents.filter(i => i.status === 'PENDING').length,
        active: incidents.filter(i => !['COMPLETED', 'REJECTED', 'PENDING'].includes(i.status)).length,
        online: providers.filter(p => p.status === 'ONLINE').length,
        total: incidents.length,
    };

    return (
        <div className="min-h-screen bg-dark-900">
            <Navbar />
            <div className="max-w-7xl mx-auto px-4 py-6">
                {/* Header */}
                <div className="mb-6">
                    <h1 className="text-2xl font-bold text-white">Admin Control Center</h1>
                    <p className="text-gray-400 mt-1">Monitor and manage emergency operations</p>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                    {[
                        { label: 'Pending', value: stats.pending, color: 'text-yellow-400', bg: 'bg-yellow-500/10' },
                        { label: 'Active', value: stats.active, color: 'text-blue-400', bg: 'bg-blue-500/10' },
                        { label: 'Providers Online', value: stats.online, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
                        { label: 'Total Incidents', value: stats.total, color: 'text-gray-300', bg: 'bg-dark-700' },
                    ].map(stat => (
                        <div key={stat.label} className={`${stat.bg} glass rounded-xl p-4`}>
                            <p className="text-gray-400 text-sm">{stat.label}</p>
                            <p className={`text-3xl font-bold ${stat.color}`}>{stat.value}</p>
                        </div>
                    ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Incidents Table */}
                    <div className="lg:col-span-2 glass rounded-2xl p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-white font-semibold flex items-center gap-2">
                                <AlertTriangle className="w-5 h-5 text-emergency-red" />
                                Incident Triage
                            </h2>
                            <div className="flex items-center gap-2">
                                <Filter className="w-4 h-4 text-gray-400" />
                                <select
                                    id="incident-filter"
                                    value={filter}
                                    onChange={(e) => setFilter(e.target.value)}
                                    className="bg-dark-800 border border-dark-500 text-white text-sm rounded-lg px-3 py-1.5 outline-none focus:border-emergency-red"
                                >
                                    <option value="ALL">All</option>
                                    <option value="PENDING">Pending</option>
                                    <option value="VERIFIED">Verified</option>
                                    <option value="DISPATCHED">Dispatched</option>
                                    <option value="EN_ROUTE">En Route</option>
                                    <option value="COMPLETED">Completed</option>
                                    <option value="REJECTED">Rejected</option>
                                </select>
                            </div>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-dark-500">
                                        <th className="text-left py-3 px-2 text-gray-400 font-medium">Type</th>
                                        <th className="text-left py-3 px-2 text-gray-400 font-medium">Citizen</th>
                                        <th className="text-left py-3 px-2 text-gray-400 font-medium">Status</th>
                                        <th className="text-left py-3 px-2 text-gray-400 font-medium">Time</th>
                                        <th className="text-left py-3 px-2 text-gray-400 font-medium">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredIncidents.length === 0 ? (
                                        <tr>
                                            <td colSpan="5" className="py-8 text-center text-gray-500">No incidents found</td>
                                        </tr>
                                    ) : (
                                        filteredIncidents.map(inc => (
                                            <tr key={inc._id} className="border-b border-dark-600/50 hover:bg-dark-700/50 transition-colors">
                                                <td className="py-3 px-2">
                                                    <span className="text-xl">
                                                        {inc.type === 'POLICE' ? '🚔' : inc.type === 'AMBULANCE' ? '🚑' : '🚒'}
                                                    </span>
                                                </td>
                                                <td className="py-3 px-2">
                                                    <p className="text-white font-medium">{inc.userId?.name || 'N/A'}</p>
                                                    <p className="text-gray-500 text-xs">{inc.userId?.phone || ''}</p>
                                                </td>
                                                <td className="py-3 px-2">
                                                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getStatusColor(inc.status)}`}>
                                                        {inc.status.replace('_', ' ')}
                                                    </span>
                                                </td>
                                                <td className="py-3 px-2 text-gray-400 text-xs">
                                                    {new Date(inc.createdAt).toLocaleTimeString()}
                                                </td>
                                                <td className="py-3 px-2">
                                                    <div className="flex items-center gap-1">
                                                        {inc.status === 'PENDING' && (
                                                            <>
                                                                <button
                                                                    onClick={() => handleVerify(inc._id)}
                                                                    className="p-1.5 bg-emerald-500/20 text-emerald-400 rounded-lg hover:bg-emerald-500/30 transition-colors"
                                                                    title="Verify"
                                                                >
                                                                    <ShieldCheck className="w-4 h-4" />
                                                                </button>
                                                                <button
                                                                    onClick={() => handleReject(inc._id)}
                                                                    className="p-1.5 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-colors"
                                                                    title="Reject"
                                                                >
                                                                    <ShieldX className="w-4 h-4" />
                                                                </button>
                                                            </>
                                                        )}
                                                        {['PENDING', 'VERIFIED'].includes(inc.status) && (
                                                            <button
                                                                onClick={() => handleShowDispatch(inc)}
                                                                className="p-1.5 bg-blue-500/20 text-blue-400 rounded-lg hover:bg-blue-500/30 transition-colors"
                                                                title="Dispatch"
                                                            >
                                                                <Send className="w-4 h-4" />
                                                            </button>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Providers Panel */}
                    <div className="glass rounded-2xl p-6">
                        <h2 className="text-white font-semibold flex items-center gap-2 mb-4">
                            <Users className="w-5 h-5 text-emerald-400" />
                            Online Providers
                        </h2>
                        <div className="space-y-3 max-h-96 overflow-y-auto">
                            {providers.filter(p => p.status !== 'OFFLINE').length === 0 ? (
                                <p className="text-gray-500 text-center py-6">No providers online</p>
                            ) : (
                                providers.filter(p => p.status !== 'OFFLINE').map(p => (
                                    <div key={p._id} className="flex items-center justify-between p-3 bg-dark-800 rounded-xl">
                                        <div className="flex items-center gap-3">
                                            <span className="text-xl">
                                                {p.serviceType === 'POLICE' ? '🚔' : p.serviceType === 'AMBULANCE' ? '🚑' : '🚒'}
                                            </span>
                                            <div>
                                                <p className="text-white font-medium text-sm">{p.userId?.name}</p>
                                                <p className="text-gray-500 text-xs">{p.serviceType}</p>
                                            </div>
                                        </div>
                                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getProviderStatus(p.status)}`}>
                                            {p.status}
                                        </span>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>

                {/* Global Map */}
                <div className="glass rounded-2xl p-4 mt-6">
                    <h2 className="text-white font-semibold flex items-center gap-2 mb-3">
                        <MapPin className="w-5 h-5 text-emergency-red" />
                        Global Provider Map
                    </h2>
                    <MapComponent
                        center={[19.3616, 84.8717]}
                        zoom={13}
                        markers={allMapMarkers}
                        style={{ height: '400px' }}
                    />
                </div>

                {/* Dispatch Modal */}
                {showDispatch && selectedIncident && (
                    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                        <div className="glass rounded-2xl p-6 max-w-lg w-full animate-slide-in max-h-[80vh] overflow-y-auto">
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-xl font-bold text-white">Dispatch Provider</h2>
                                <button onClick={() => setShowDispatch(false)} className="text-gray-400 hover:text-white">
                                    <XCircle className="w-6 h-6" />
                                </button>
                            </div>

                            <div className="mb-4 p-3 bg-dark-800 rounded-xl">
                                <p className="text-white font-medium">{selectedIncident.type} Emergency</p>
                                <p className="text-gray-400 text-sm">Citizen: {selectedIncident.userId?.name}</p>
                                <p className="text-gray-400 text-sm">Location: {selectedIncident.location?.address}</p>
                            </div>

                            <h3 className="text-white font-semibold mb-3">
                                {nearbyProviders.length > 0 ? '3 Nearest Available Providers' : 'No providers available'}
                            </h3>

                            <div className="space-y-3">
                                {nearbyProviders.map(p => (
                                    <div key={p._id} className="flex items-center justify-between p-4 bg-dark-800 rounded-xl border border-dark-500 hover:border-emerald-500/50 transition-colors">
                                        <div className="flex items-center gap-3">
                                            <span className="text-2xl">
                                                {p.serviceType === 'POLICE' ? '🚔' : p.serviceType === 'AMBULANCE' ? '🚑' : '🚒'}
                                            </span>
                                            <div>
                                                <p className="text-white font-medium">{p.userId?.name}</p>
                                                <p className="text-gray-400 text-sm">{p.distance} km away • ~{p.eta} min</p>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => handleAssign(p._id)}
                                            className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-emerald-700 text-white font-medium rounded-xl hover:from-emerald-500 hover:to-emerald-600 transition-all text-sm glow-emerald"
                                        >
                                            Assign
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ControlCenter;
