import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import LandingPage from './pages/LandingPage';
import CitizenDashboard from './pages/citizen/Dashboard';
import ControlCenter from './pages/admin/ControlCenter';
import ProviderDashboard from './pages/provider/ProviderDashboard';

const AppRoutes = () => {
    const { user, loading } = useAuth();

    if (loading) {
        return (
            <div className="min-h-screen bg-dark-900 flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-16 h-16 border-4 border-emergency-red border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-gray-400">Loading ERS...</p>
                </div>
            </div>
        );
    }

    return (
        <Routes>
            <Route path="/" element={user ? <Navigate to={user.role === 'ADMIN' ? '/admin' : user.role === 'PROVIDER' ? '/provider' : '/citizen'} /> : <LandingPage />} />
            <Route path="/login" element={user ? <Navigate to={user.role === 'ADMIN' ? '/admin' : user.role === 'PROVIDER' ? '/provider' : '/citizen'} /> : <Login />} />
            <Route path="/register" element={user ? <Navigate to={user.role === 'ADMIN' ? '/admin' : user.role === 'PROVIDER' ? '/provider' : '/citizen'} /> : <Register />} />

            <Route path="/citizen" element={
                <ProtectedRoute roles={['USER']}>
                    <CitizenDashboard />
                </ProtectedRoute>
            } />

            <Route path="/admin" element={
                <ProtectedRoute roles={['ADMIN']}>
                    <ControlCenter />
                </ProtectedRoute>
            } />

            <Route path="/provider" element={
                <ProtectedRoute roles={['PROVIDER']}>
                    <ProviderDashboard />
                </ProtectedRoute>
            } />

            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes >
    );
};

const App = () => {
    return (
        <Router>
            <AuthProvider>
                <SocketProvider>
                    <AppRoutes />
                    <Toaster
                        position="top-right"
                        toastOptions={{
                            duration: 4000,
                            style: {
                                background: '#1a1a25',
                                color: '#e2e8f0',
                                border: '1px solid #33334a',
                                borderRadius: '12px',
                                fontSize: '14px'
                            },
                            success: {
                                iconTheme: { primary: '#059669', secondary: '#fff' }
                            },
                            error: {
                                iconTheme: { primary: '#DC2626', secondary: '#fff' }
                            }
                        }}
                    />
                </SocketProvider>
            </AuthProvider>
        </Router>
    );
};

export default App;
