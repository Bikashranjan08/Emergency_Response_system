import { Link } from 'react-router-dom';
import {
    Siren, Shield, MapPin, Radio, Clock, Users,
    ArrowRight, Zap, Eye, Phone, ChevronRight,
    Ambulance, Flame, ShieldCheck, Navigation,
    HeartPulse, BarChart3, Globe, Lock
} from 'lucide-react';

const LandingPage = () => {
    const features = [
        {
            icon: Zap,
            title: 'Instant SOS Alerts',
            desc: 'One-tap emergency buttons for Police, Ambulance, and Fire services. GPS coordinates captured automatically.',
            color: 'from-red-500 to-rose-600',
            glow: 'shadow-red-500/20'
        },
        {
            icon: Navigation,
            title: 'Live GPS Tracking',
            desc: 'Real-time tracking of dispatched responders on an interactive map with dynamic ETA updates.',
            color: 'from-blue-500 to-indigo-600',
            glow: 'shadow-blue-500/20'
        },
        {
            icon: BarChart3,
            title: 'Smart Dispatch',
            desc: 'AI-powered Haversine algorithm finds the 3 nearest available responders for optimal assignment.',
            color: 'from-purple-500 to-violet-600',
            glow: 'shadow-purple-500/20'
        },
        {
            icon: Radio,
            title: 'Real-Time Telemetry',
            desc: 'Bi-directional Socket.io streams for live location updates every 5 seconds between all parties.',
            color: 'from-emerald-500 to-teal-600',
            glow: 'shadow-emerald-500/20'
        },
        {
            icon: ShieldCheck,
            title: 'Role-Based Security',
            desc: 'Secure JWT authentication with distinct portals for Citizens, Dispatchers, and Responders.',
            color: 'from-amber-500 to-orange-600',
            glow: 'shadow-amber-500/20'
        },
        {
            icon: Globe,
            title: 'Open Source Maps',
            desc: 'Powered by Leaflet.js and OpenStreetMap — zero-cost, no API limits, full global coverage.',
            color: 'from-cyan-500 to-sky-600',
            glow: 'shadow-cyan-500/20'
        }
    ];

    const steps = [
        { num: '01', title: 'Request Help', desc: 'Tap the SOS button for Police, Ambulance, or Fire service. Your location is captured instantly.', emoji: '🆘' },
        { num: '02', title: 'Dispatch Verifies', desc: 'Admin control center receives the alert, verifies the emergency, and identifies nearby responders.', emoji: '📡' },
        { num: '03', title: 'Responder Assigned', desc: 'The nearest available unit is dispatched. You see them moving toward you in real-time on the map.', emoji: '🚨' },
        { num: '04', title: 'Help Arrives', desc: 'Track ETA live. Responder progresses through Accept → En-Route → Arrived → Completed.', emoji: '✅' },
    ];

    const stats = [
        { value: '<3s', label: 'Alert Dispatch', icon: Zap },
        { value: '24/7', label: 'Always Online', icon: Radio },
        { value: '3', label: 'Service Types', icon: Shield },
        { value: '100%', label: 'Open Source', icon: Lock },
    ];

    return (
        <div className="min-h-screen bg-dark-900 overflow-x-hidden">
            {/* Navigation */}
            <nav className="fixed top-0 w-full z-50 glass border-b border-white/5">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        <div className="flex items-center gap-3">
                            <div className="relative">
                                <Siren className="w-8 h-8 text-emergency-red" />
                                <div className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emergency-red rounded-full animate-pulse"></div>
                            </div>
                            <span className="text-xl font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
                                ERS
                            </span>
                        </div>
                        <div className="flex items-center gap-3">
                            <Link
                                to="/login"
                                className="px-4 py-2 text-sm font-medium text-gray-300 hover:text-white transition-colors"
                            >
                                Sign In
                            </Link>
                            <Link
                                to="/register"
                                className="px-5 py-2 text-sm font-semibold bg-gradient-to-r from-emergency-red to-red-700 text-white rounded-xl hover:from-red-600 hover:to-red-800 transition-all shadow-lg shadow-red-900/30"
                            >
                                Get Started
                            </Link>
                        </div>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="relative pt-32 pb-20 px-4 sm:px-6 lg:px-8">
                {/* Background orbs */}
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    <div className="absolute top-20 left-1/4 w-[500px] h-[500px] bg-emergency-red/8 rounded-full blur-[128px]"></div>
                    <div className="absolute top-40 right-1/4 w-[400px] h-[400px] bg-blue-600/8 rounded-full blur-[128px]"></div>
                    <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-purple-600/5 rounded-full blur-[100px]"></div>
                </div>

                {/* Grid pattern overlay */}
                <div className="absolute inset-0 opacity-[0.03]" style={{
                    backgroundImage: `linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)`,
                    backgroundSize: '60px 60px'
                }}></div>

                <div className="max-w-5xl mx-auto text-center relative z-10">
                    {/* Badge */}
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emergency-red/10 border border-emergency-red/20 text-emergency-red text-sm font-medium mb-8 animate-fade-in">
                        <span className="w-2 h-2 bg-emergency-red rounded-full animate-pulse"></span>
                        Real-Time Emergency Response Platform
                    </div>

                    {/* Heading */}
                    <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black text-white leading-tight mb-6 animate-fade-in">
                        Every Second
                        <br />
                        <span className="bg-gradient-to-r from-emergency-red via-rose-500 to-orange-500 bg-clip-text text-transparent">
                            Counts.
                        </span>
                    </h1>

                    {/* Subheading */}
                    <p className="text-lg sm:text-xl text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed animate-fade-in">
                        A production-grade emergency dispatch system connecting citizens with responders in real-time.
                        One tap to request help. Live GPS tracking. Smart dispatch.
                    </p>

                    {/* CTA Buttons */}
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16 animate-fade-in">
                        <Link
                            to="/register"
                            className="group flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-emergency-red to-red-700 text-white font-bold rounded-2xl hover:from-red-600 hover:to-red-800 transition-all shadow-2xl shadow-red-900/40 text-lg"
                        >
                            <Siren className="w-5 h-5" />
                            Start Now
                            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                        </Link>
                        <Link
                            to="/login"
                            className="flex items-center gap-2 px-8 py-4 border-2 border-dark-500 text-gray-300 font-semibold rounded-2xl hover:border-gray-400 hover:text-white transition-all text-lg"
                        >
                            <Lock className="w-5 h-5" />
                            Sign In
                        </Link>
                    </div>

                    {/* Hero visual — Three portal preview cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl mx-auto animate-fade-in">
                        {[
                            {
                                emoji: '🆘', title: 'Citizen Portal', subtitle: 'Request emergency help',
                                gradient: 'from-blue-500/10 to-blue-600/5', border: 'border-blue-500/20',
                                items: ['One-tap SOS', 'Live tracking', 'ETA display']
                            },
                            {
                                emoji: '📡', title: 'Admin Center', subtitle: 'Dispatch & manage',
                                gradient: 'from-purple-500/10 to-purple-600/5', border: 'border-purple-500/20',
                                items: ['Incident triage', 'Smart dispatch', 'Global map']
                            },
                            {
                                emoji: '🚑', title: 'Responder App', subtitle: 'Accept & respond',
                                gradient: 'from-emerald-500/10 to-emerald-600/5', border: 'border-emerald-500/20',
                                items: ['Duty toggle', 'Mission status', 'GPS telemetry']
                            },
                        ].map((portal, i) => (
                            <div key={i} className={`relative group p-6 rounded-2xl bg-gradient-to-b ${portal.gradient} border ${portal.border} backdrop-blur-sm hover:scale-[1.03] transition-all duration-300`}>
                                <span className="text-4xl mb-3 block">{portal.emoji}</span>
                                <h3 className="text-white font-bold text-lg mb-1">{portal.title}</h3>
                                <p className="text-gray-400 text-sm mb-3">{portal.subtitle}</p>
                                <ul className="space-y-1.5">
                                    {portal.items.map((item, j) => (
                                        <li key={j} className="flex items-center gap-2 text-xs text-gray-500">
                                            <ChevronRight className="w-3 h-3 text-gray-600" />
                                            {item}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Stats Strip */}
            <section className="relative py-8 border-y border-dark-600/50">
                <div className="max-w-5xl mx-auto px-4">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                        {stats.map((stat, i) => (
                            <div key={i} className="flex items-center gap-4 justify-center">
                                <div className="w-10 h-10 rounded-xl bg-dark-700 flex items-center justify-center">
                                    <stat.icon className="w-5 h-5 text-emergency-red" />
                                </div>
                                <div>
                                    <p className="text-2xl font-bold text-white">{stat.value}</p>
                                    <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">{stat.label}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section className="py-24 px-4 sm:px-6 lg:px-8 relative">
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    <div className="absolute top-1/2 left-0 w-[400px] h-[400px] bg-blue-600/5 rounded-full blur-[100px]"></div>
                    <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-emergency-red/5 rounded-full blur-[100px]"></div>
                </div>

                <div className="max-w-6xl mx-auto relative z-10">
                    <div className="text-center mb-16">
                        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-dark-700 text-gray-400 text-xs font-medium mb-4 uppercase tracking-wider">
                            <Zap className="w-3.5 h-3.5 text-emergency-red" />
                            Features
                        </div>
                        <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
                            Built for <span className="text-emergency-red">Critical</span> Moments
                        </h2>
                        <p className="text-gray-400 max-w-xl mx-auto">
                            Every feature is designed for speed, reliability, and real-time coordination when it matters most.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {features.map((feature, i) => (
                            <div
                                key={i}
                                className={`group relative p-6 rounded-2xl bg-dark-800/50 border border-dark-600/50 hover:border-dark-500 transition-all duration-300 hover:-translate-y-1 shadow-xl ${feature.glow}`}
                            >
                                <div className={`inline-flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br ${feature.color} mb-4 shadow-lg`}>
                                    <feature.icon className="w-6 h-6 text-white" />
                                </div>
                                <h3 className="text-white font-bold text-lg mb-2">{feature.title}</h3>
                                <p className="text-gray-400 text-sm leading-relaxed">{feature.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* How It Works Section */}
            <section className="py-24 px-4 sm:px-6 lg:px-8 relative">
                <div className="max-w-5xl mx-auto">
                    <div className="text-center mb-16">
                        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-dark-700 text-gray-400 text-xs font-medium mb-4 uppercase tracking-wider">
                            <Clock className="w-3.5 h-3.5 text-emergency-red" />
                            How It Works
                        </div>
                        <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
                            Help in <span className="text-emergency-red">Four</span> Steps
                        </h2>
                        <p className="text-gray-400 max-w-xl mx-auto">
                            From emergency to resolution — a seamless workflow connecting you with the nearest responder.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {steps.map((step, i) => (
                            <div key={i} className="relative group">
                                {/* Connector line */}
                                {i < steps.length - 1 && (
                                    <div className="hidden lg:block absolute top-12 left-full w-full h-px bg-gradient-to-r from-dark-500 to-transparent z-0" style={{ width: 'calc(100% - 2rem)' }}></div>
                                )}
                                <div className="relative p-6 rounded-2xl bg-dark-800/30 border border-dark-600/30 hover:border-emergency-red/30 transition-all duration-300 group-hover:-translate-y-1">
                                    <span className="text-4xl mb-4 block">{step.emoji}</span>
                                    <div className="flex items-baseline gap-2 mb-2">
                                        <span className="text-emergency-red/40 text-sm font-bold font-mono">{step.num}</span>
                                        <h3 className="text-white font-bold">{step.title}</h3>
                                    </div>
                                    <p className="text-gray-500 text-sm leading-relaxed">{step.desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Service Types Section */}
            <section className="py-20 px-4 sm:px-6 lg:px-8">
                <div className="max-w-4xl mx-auto">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
                            Three Services, <span className="text-emergency-red">One Platform</span>
                        </h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {[
                            { emoji: '🚔', name: 'Police', desc: 'Law enforcement response for crimes, threats, and public safety incidents.', color: 'from-blue-600 to-blue-800', border: 'border-blue-500/30', glow: 'hover:shadow-blue-500/20' },
                            { emoji: '🚑', name: 'Ambulance', desc: 'Emergency medical services for injuries, health crises, and medical transport.', color: 'from-red-600 to-red-800', border: 'border-red-500/30', glow: 'hover:shadow-red-500/20' },
                            { emoji: '🚒', name: 'Fire', desc: 'Fire department response for fires, hazardous materials, and rescue operations.', color: 'from-amber-600 to-amber-800', border: 'border-amber-500/30', glow: 'hover:shadow-amber-500/20' },
                        ].map((svc, i) => (
                            <div key={i} className={`group relative overflow-hidden rounded-2xl border ${svc.border} ${svc.glow} hover:shadow-2xl transition-all duration-300 hover:-translate-y-1`}>
                                <div className={`absolute inset-0 bg-gradient-to-b ${svc.color} opacity-10 group-hover:opacity-15 transition-opacity`}></div>
                                <div className="relative p-8 text-center">
                                    <span className="text-6xl mb-4 block group-hover:scale-110 transition-transform duration-300">{svc.emoji}</span>
                                    <h3 className="text-white font-bold text-xl mb-2">{svc.name}</h3>
                                    <p className="text-gray-400 text-sm leading-relaxed">{svc.desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-24 px-4 sm:px-6 lg:px-8 relative">
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-emergency-red/8 rounded-full blur-[150px]"></div>
                </div>

                <div className="max-w-3xl mx-auto text-center relative z-10">
                    <div className="p-12 rounded-3xl glass border border-dark-500/50">
                        <Siren className="w-14 h-14 text-emergency-red mx-auto mb-6" />
                        <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
                            Ready to Save Lives?
                        </h2>
                        <p className="text-gray-400 mb-8 max-w-md mx-auto">
                            Join the Emergency Response Network. Register as a Citizen, Dispatcher, or Responder and be part of the system that makes every second count.
                        </p>
                        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                            <Link
                                to="/register"
                                className="group flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-emergency-red to-red-700 text-white font-bold rounded-2xl hover:from-red-600 hover:to-red-800 transition-all shadow-2xl shadow-red-900/40"
                            >
                                Create Free Account
                                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                            </Link>
                            <Link
                                to="/login"
                                className="flex items-center gap-2 px-8 py-4 text-gray-400 hover:text-white font-semibold transition-colors"
                            >
                                Already registered? Sign in
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="border-t border-dark-600/50 py-8 px-4">
                <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-2">
                        <Siren className="w-5 h-5 text-emergency-red" />
                        <span className="text-sm font-semibold text-gray-400">Emergency Response System</span>
                    </div>
                    <p className="text-gray-600 text-xs">
                        Built with React, Node.js, Socket.io & OpenStreetMap — 100% Open Source
                    </p>
                </div>
            </footer>
        </div>
    );
};

export default LandingPage;
