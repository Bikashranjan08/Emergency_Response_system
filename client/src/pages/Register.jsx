import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Siren, Mail, Lock, User, Phone, ArrowRight, Shield, Truck, KeyRound, Eye, EyeOff } from 'lucide-react';

const Register = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        phone: '',
        role: 'USER',
        serviceType: 'POLICE'
    });
    const [secretKey, setSecretKey] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showSecretKey, setShowSecretKey] = useState(false);
    const { register } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const payload = { ...formData };
            if (payload.role !== 'PROVIDER') delete payload.serviceType;
            if (payload.role === 'ADMIN') payload.secretKey = secretKey;
            const user = await register(payload);
            const routes = { USER: '/citizen', ADMIN: '/admin', PROVIDER: '/provider' };
            navigate(routes[user.role] || '/');
        } catch {
            // Error handled in AuthContext
        } finally {
            setLoading(false);
        }
    };

    const roles = [
        { value: 'USER', label: 'Citizen', icon: User, color: 'border-blue-500 bg-blue-500/10 text-blue-400' },
        { value: 'ADMIN', label: 'Admin', icon: Shield, color: 'border-purple-500 bg-purple-500/10 text-purple-400' },
        { value: 'PROVIDER', label: 'Responder', icon: Truck, color: 'border-emerald-500 bg-emerald-500/10 text-emerald-400' },
    ];

    const services = [
        { value: 'POLICE', label: 'Police', emoji: '🚔' },
        { value: 'AMBULANCE', label: 'Ambulance', emoji: '🚑' },
        { value: 'FIRE', label: 'Fire', emoji: '🚒' },
    ];

    return (
        <div className="min-h-screen bg-dark-900 flex items-center justify-center px-4 py-8 relative overflow-hidden">
            {/* Background effects */}
            <div className="absolute inset-0">
                <div className="absolute top-1/3 left-1/3 w-96 h-96 bg-emergency-red/5 rounded-full blur-3xl"></div>
                <div className="absolute bottom-1/3 right-1/3 w-96 h-96 bg-emerald-600/5 rounded-full blur-3xl"></div>
            </div>

            <div className="w-full max-w-md relative z-10 animate-fade-in">
                {/* Header */}
                <div className="text-center mb-6">
                    <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-emergency-red to-red-700 mb-4 shadow-lg shadow-red-900/30">
                        <Siren className="w-10 h-10 text-white" />
                    </div>
                    <h1 className="text-3xl font-bold text-white mb-2">Create Account</h1>
                    <p className="text-gray-400">Join the Emergency Response Network</p>
                </div>

                {/* Form */}
                <div className="glass rounded-2xl p-8">
                    <form onSubmit={handleSubmit} className="space-y-4">
                        {/* Name */}
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-1.5">Full Name</label>
                            <div className="relative">
                                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                                <input
                                    id="register-name"
                                    name="name"
                                    type="text"
                                    value={formData.name}
                                    onChange={handleChange}
                                    className="w-full pl-11 pr-4 py-2.5 bg-dark-800 border border-dark-500 rounded-xl text-white placeholder-gray-500 focus:border-emergency-red focus:ring-1 focus:ring-emergency-red outline-none transition-all"
                                    placeholder="John Doe"
                                    required
                                />
                            </div>
                        </div>

                        {/* Email */}
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-1.5">Email</label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                                <input
                                    id="register-email"
                                    name="email"
                                    type="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    className="w-full pl-11 pr-4 py-2.5 bg-dark-800 border border-dark-500 rounded-xl text-white placeholder-gray-500 focus:border-emergency-red focus:ring-1 focus:ring-emergency-red outline-none transition-all"
                                    placeholder="you@example.com"
                                    required
                                />
                            </div>
                        </div>

                        {/* Password */}
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-1.5">Password</label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                                <input
                                    id="register-password"
                                    name="password"
                                    type={showPassword ? 'text' : 'password'}
                                    value={formData.password}
                                    onChange={handleChange}
                                    className="w-full pl-11 pr-11 py-2.5 bg-dark-800 border border-dark-500 rounded-xl text-white placeholder-gray-500 focus:border-emergency-red focus:ring-1 focus:ring-emergency-red outline-none transition-all"
                                    placeholder="Min 6 characters"
                                    minLength={6}
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors"
                                >
                                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                </button>
                            </div>
                        </div>

                        {/* Phone */}
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-1.5">Phone</label>
                            <div className="relative">
                                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                                <input
                                    id="register-phone"
                                    name="phone"
                                    type="tel"
                                    value={formData.phone}
                                    onChange={handleChange}
                                    className="w-full pl-11 pr-4 py-2.5 bg-dark-800 border border-dark-500 rounded-xl text-white placeholder-gray-500 focus:border-emergency-red focus:ring-1 focus:ring-emergency-red outline-none transition-all"
                                    placeholder="+91 XXXXX XXXXX"
                                />
                            </div>
                        </div>

                        {/* Role Selection */}
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">Role</label>
                            <div className="grid grid-cols-3 gap-2">
                                {roles.map(role => (
                                    <button
                                        key={role.value}
                                        type="button"
                                        onClick={() => setFormData({ ...formData, role: role.value })}
                                        className={`p-3 rounded-xl border-2 transition-all flex flex-col items-center gap-1 ${formData.role === role.value
                                                ? role.color
                                                : 'border-dark-500 bg-dark-800 text-gray-400 hover:border-dark-400'
                                            }`}
                                    >
                                        <role.icon className="w-5 h-5" />
                                        <span className="text-xs font-medium">{role.label}</span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Service Type (only for Provider) */}
                        {formData.role === 'PROVIDER' && (
                            <div className="animate-slide-in">
                                <label className="block text-sm font-medium text-gray-300 mb-2">Service Type</label>
                                <div className="grid grid-cols-3 gap-2">
                                    {services.map(svc => (
                                        <button
                                            key={svc.value}
                                            type="button"
                                            onClick={() => setFormData({ ...formData, serviceType: svc.value })}
                                            className={`p-3 rounded-xl border-2 transition-all flex flex-col items-center gap-1 ${formData.serviceType === svc.value
                                                    ? 'border-emerald-500 bg-emerald-500/10 text-emerald-400'
                                                    : 'border-dark-500 bg-dark-800 text-gray-400 hover:border-dark-400'
                                                }`}
                                        >
                                            <span className="text-xl">{svc.emoji}</span>
                                            <span className="text-xs font-medium">{svc.label}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Admin Secret Key (only for Admin) */}
                        {formData.role === 'ADMIN' && (
                            <div className="animate-slide-in">
                                <label className="block text-sm font-medium text-purple-300 mb-1.5">
                                    🔐 Admin Secret Key
                                </label>
                                <div className="relative">
                                    <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-purple-500" />
                                    <input
                                        id="register-secret-key"
                                        name="secretKey"
                                        type={showSecretKey ? 'text' : 'password'}
                                        value={secretKey}
                                        onChange={(e) => setSecretKey(e.target.value)}
                                        className="w-full pl-11 pr-11 py-2.5 bg-dark-800 border border-purple-500/50 rounded-xl text-white placeholder-gray-500 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 outline-none transition-all"
                                        placeholder="Enter admin secret key"
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowSecretKey(!showSecretKey)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-purple-500/70 hover:text-purple-400 transition-colors"
                                    >
                                        {showSecretKey ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                    </button>
                                </div>
                                <p className="text-xs text-purple-400/70 mt-1">Required for all Admin accounts. Contact your system administrator.</p>
                            </div>
                        )}

                        <button
                            id="register-submit"
                            type="submit"
                            disabled={loading}
                            className="w-full py-3 bg-gradient-to-r from-emergency-red to-red-700 hover:from-red-600 hover:to-red-800 text-white font-semibold rounded-xl flex items-center justify-center gap-2 transition-all disabled:opacity-50 glow-red mt-2"
                        >
                            {loading ? (
                                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                            ) : (
                                <>
                                    Create Account <ArrowRight className="w-5 h-5" />
                                </>
                            )}
                        </button>
                    </form>

                    <div className="mt-5 text-center">
                        <p className="text-gray-400 text-sm">
                            Already have an account?{' '}
                            <Link to="/login" className="text-emergency-red hover:text-red-400 font-medium transition-colors">
                                Sign in
                            </Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Register;
