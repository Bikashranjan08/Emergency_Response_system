import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import {
    ShieldAlert, LogOut, User, Radio,
    LayoutDashboard, Siren
} from 'lucide-react';

const Navbar = () => {
    const { user, logout } = useAuth();
    const { connected } = useSocket();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const getRoleRoute = () => {
        switch (user?.role) {
            case 'USER': return '/citizen';
            case 'ADMIN': return '/admin';
            case 'PROVIDER': return '/provider';
            default: return '/login';
        }
    };

    const getRoleBadge = () => {
        switch (user?.role) {
            case 'USER': return { label: 'Citizen', color: 'bg-blue-500/20 text-blue-400' };
            case 'ADMIN': return { label: 'Dispatcher', color: 'bg-purple-500/20 text-purple-400' };
            case 'PROVIDER': return { label: 'Responder', color: 'bg-emerald-500/20 text-emerald-400' };
            default: return { label: '', color: '' };
        }
    };

    const badge = getRoleBadge();

    return (
        <nav className="glass sticky top-0 z-50 border-b border-dark-500/50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    {/* Logo */}
                    <Link to={getRoleRoute()} className="flex items-center gap-3 group">
                        <div className="relative">
                            <Siren className="w-8 h-8 text-emergency-red group-hover:scale-110 transition-transform" />
                            <div className="absolute -top-1 -right-1 w-3 h-3 bg-emergency-red rounded-full animate-pulse"></div>
                        </div>
                        <span className="text-xl font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
                            ERS
                        </span>
                    </Link>

                    {/* Right side */}
                    <div className="flex items-center gap-4">
                        {/* Connection status */}
                        <div className="flex items-center gap-2">
                            <Radio className={`w-4 h-4 ${connected ? 'text-emerald-400' : 'text-red-400'}`} />
                            <span className={`text-xs font-medium ${connected ? 'text-emerald-400' : 'text-red-400'}`}>
                                {connected ? 'Live' : 'Offline'}
                            </span>
                        </div>

                        {/* Role badge */}
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${badge.color}`}>
                            {badge.label}
                        </span>

                        {/* User info */}
                        <div className="flex items-center gap-2 text-sm">
                            <User className="w-4 h-4 text-gray-400" />
                            <span className="text-gray-300 hidden sm:inline">{user?.name}</span>
                        </div>

                        {/* Logout */}
                        <button
                            onClick={handleLogout}
                            className="flex items-center gap-2 px-3 py-2 rounded-lg text-gray-400 hover:text-white hover:bg-dark-600 transition-all text-sm"
                            id="logout-btn"
                        >
                            <LogOut className="w-4 h-4" />
                            <span className="hidden sm:inline">Logout</span>
                        </button>
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
