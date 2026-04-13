const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Provider = require('../models/Provider');

// Constant Admin Secret Key
const ADMIN_SECRET_KEY = 'Main_Admin_01';

// Generate JWT
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

// @desc    Register a new user
// @route   POST /api/auth/register
exports.register = async (req, res, next) => {
    try {
        const { name, email, password, phone, role, serviceType, secretKey } = req.body;

        // Validate Admin secret key
        if (role === 'ADMIN') {
            if (!secretKey || secretKey !== ADMIN_SECRET_KEY) {
                return res.status(403).json({ success: false, message: 'Invalid Admin secret key. Registration denied.' });
            }
        }

        // Check if user exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ success: false, message: 'Email already registered.' });
        }

        // Create user
        const user = await User.create({ name, email, password, phone, role: role || 'USER' });

        // If provider, create provider record
        if (role === 'PROVIDER') {
            if (!serviceType) {
                return res.status(400).json({ success: false, message: 'Service type is required for providers.' });
            }
            await Provider.create({ userId: user._id, serviceType });
        }

        const token = generateToken(user._id);

        res.status(201).json({
            success: true,
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                phone: user.phone
            }
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Login user
// @route   POST /api/auth/login
exports.login = async (req, res, next) => {
    try {
        const { email, password, secretKey } = req.body;

        if (!email || !password) {
            return res.status(400).json({ success: false, message: 'Please provide email and password.' });
        }

        const user = await User.findOne({ email }).select('+password');
        if (!user) {
            return res.status(401).json({ success: false, message: 'Invalid credentials.' });
        }

        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return res.status(401).json({ success: false, message: 'Invalid credentials.' });
        }

        // Validate Admin secret key on login
        if (user.role === 'ADMIN') {
            if (!secretKey || secretKey !== ADMIN_SECRET_KEY) {
                return res.status(403).json({ success: false, message: 'Invalid Admin secret key. Access denied.' });
            }
        }

        const token = generateToken(user._id);

        res.json({
            success: true,
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                phone: user.phone
            }
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get current logged-in user
// @route   GET /api/auth/me
exports.getMe = async (req, res, next) => {
    try {
        const user = req.user;
        let providerData = null;

        if (user.role === 'PROVIDER') {
            providerData = await Provider.findOne({ userId: user._id });
        }

        res.json({
            success: true,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                phone: user.phone
            },
            provider: providerData
        });
    } catch (error) {
        next(error);
    }
};
