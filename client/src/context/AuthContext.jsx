import { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';

const AuthContext = createContext(null);

export const useAuth = () => {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth must be used within AuthProvider');
    return ctx;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [provider, setProvider] = useState(null);
    const [token, setToken] = useState(localStorage.getItem('ers_token'));
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (token) {
            fetchUser();
        } else {
            setLoading(false);
        }
    }, [token]);

    const fetchUser = async () => {
        try {
            const res = await api.get('/auth/me');
            setUser(res.data.user);
            setProvider(res.data.provider);
        } catch (err) {
            console.error('Auth check failed:', err);
            logout();
        } finally {
            setLoading(false);
        }
    };

    const login = async (email, password, secretKey) => {
        try {
            const payload = { email, password };
            if (secretKey) payload.secretKey = secretKey;
            const res = await api.post('/auth/login', payload);
            const { token: newToken, user: userData } = res.data;
            localStorage.setItem('ers_token', newToken);
            localStorage.setItem('ers_user', JSON.stringify(userData));
            setToken(newToken);
            setUser(userData);
            toast.success(`Welcome back, ${userData.name}!`);
            return userData;
        } catch (err) {
            const msg = err.response?.data?.message || 'Login failed';
            toast.error(msg);
            throw err;
        }
    };

    const register = async (formData) => {
        try {
            const res = await api.post('/auth/register', formData);
            const { token: newToken, user: userData } = res.data;
            localStorage.setItem('ers_token', newToken);
            localStorage.setItem('ers_user', JSON.stringify(userData));
            setToken(newToken);
            setUser(userData);
            toast.success('Registration successful!');
            return userData;
        } catch (err) {
            const msg = err.response?.data?.message || 'Registration failed';
            toast.error(msg);
            throw err;
        }
    };

    const logout = () => {
        localStorage.removeItem('ers_token');
        localStorage.removeItem('ers_user');
        setToken(null);
        setUser(null);
        setProvider(null);
    };

    return (
        <AuthContext.Provider value={{ user, provider, token, loading, login, register, logout, fetchUser }}>
            {children}
        </AuthContext.Provider>
    );
};
