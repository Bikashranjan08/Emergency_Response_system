import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Siren, Mail, Lock, ArrowRight, Shield, User, Truck, KeyRound, Eye, EyeOff } from 'lucide-react';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState('');
    const [secretKey, setSecretKey] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showSecretKey, setShowSecretKey] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const user = await login(email, password, role === 'ADMIN' ? secretKey : undefined);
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

    return (
        <div className="min-h-screen bg-dark-900 flex items-center justify-center px-4 relative overflow-hidden">
            {/* Background effects */}
            <div className="absolute inset-0">
                <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-emergency-red/5 rounded-full blur-3xl"></div>
                <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-600/5 rounded-full blur-3xl"></div>
            </div>

            <div className="w-full max-w-md relative z-10 animate-fade-in">
                {/* Header */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-emergency-red to-red-700 mb-4 shadow-lg shadow-red-900/30">
                        <Siren className="w-10 h-10 text-white" />
                    </div>
                    <h1 className="text-3xl font-bold text-white mb-2">Emergency Response</h1>
                    <p className="text-gray-400">Sign in to access your portal</p>
                </div>

                {/* Form */}
                <div className="glass rounded-2xl p-8">
                    <form onSubmit={handleSubmit} className="space-y-5">

                        {/* Email */}
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">Email Address</label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                                <input
                                    id="login-email"
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full pl-11 pr-4 py-3 bg-dark-800 border border-dark-500 rounded-xl text-white placeholder-gray-500 focus:border-emergency-red focus:ring-1 focus:ring-emergency-red outline-none transition-all"
                                    placeholder="you@example.com"
                                    required
                                />
                            </div>
                        </div>

                        {/* Password */}
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">Password</label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                                <input
                                    id="login-password"
                                    type={showPassword ? 'text' : 'password'}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full pl-11 pr-11 py-3 bg-dark-800 border border-dark-500 rounded-xl text-white placeholder-gray-500 focus:border-emergency-red focus:ring-1 focus:ring-emergency-red outline-none transition-all"
                                    placeholder="••••••••"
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

                        {/* Role Selection */}
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">
                                Logging in as <span className="text-gray-500 font-normal">(optional — required for Admin)</span>
                            </label>
                            <div className="grid grid-cols-3 gap-2">
                                {roles.map(r => (
                                    <button
                                        key={r.value}
                                        type="button"
                                        onClick={() => setRole(prev => prev === r.value ? '' : r.value)}
                                        className={`p-3 rounded-xl border-2 transition-all flex flex-col items-center gap-1 ${role === r.value
                                            ? r.color
                                            : 'border-dark-500 bg-dark-800 text-gray-400 hover:border-dark-400'
                                            }`}
                                    >
                                        <r.icon className="w-5 h-5" />
                                        <span className="text-xs font-medium">{r.label}</span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Admin Secret Key — only when Admin role selected */}
                        {role === 'ADMIN' && (
                            <div className="animate-slide-in">
                                <label className="block text-sm font-medium text-purple-300 mb-1.5">
                                    🔐 Admin Secret Key
                                </label>
                                <div className="relative">
                                    <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-purple-500" />
                                    <input
                                        id="login-secret-key"
                                        type={showSecretKey ? 'text' : 'password'}
                                        value={secretKey}
                                        onChange={(e) => setSecretKey(e.target.value)}
                                        className="w-full pl-11 pr-11 py-3 bg-dark-800 border border-purple-500/50 rounded-xl text-white placeholder-gray-500 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 outline-none transition-all"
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
                                <p className="text-xs text-purple-400/70 mt-1">Required to authenticate as Admin.</p>
                            </div>
                        )}

                        <button
                            id="login-submit"
                            type="submit"
                            disabled={loading}
                            className="w-full py-3 bg-gradient-to-r from-emergency-red to-red-700 hover:from-red-600 hover:to-red-800 text-white font-semibold rounded-xl flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed glow-red"
                        >
                            {loading ? (
                                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                            ) : (
                                <>
                                    Sign In <ArrowRight className="w-5 h-5" />
                                </>
                            )}
                        </button>
                    </form>

                    <div className="mt-6 text-center">
                        <p className="text-gray-400 text-sm">
                            Don't have an account?{' '}
                            <Link to="/register" className="text-emergency-red hover:text-red-400 font-medium transition-colors">
                                Register here
                            </Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;
