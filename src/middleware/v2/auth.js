import jwt from 'jsonwebtoken';
import User from '../../models/v2/User.js';

export const authenticate = async (req, res, next) => {
    try {
        const token = req.header('Authorization')?.replace('Bearer ', '');
        
        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'Access denied. No token provided.'
            });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.userId).select('-password');
        
        if (!user || !user.isActive) {
            return res.status(401).json({
                success: false,
                message: 'Invalid token or user not found.'
            });
        }

        req.user = { userId: user._id, role: user.role, permissions: user.permissions };
        next();
    } catch (error) {
        res.status(401).json({
            success: false,
            message: 'Invalid token.',
            error: error.message
        });
    }
};

export const authorize = (...roles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: 'Access denied. Authentication required.'
            });
        }

        if (!roles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: 'Access denied. Insufficient permissions.'
            });
        }

        next();
    };
};

export const checkPermission = (permission) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: 'Access denied. Authentication required.'
            });
        }

        if (!req.user.permissions[permission]) {
            return res.status(403).json({
                success: false,
                message: `Access denied. ${permission} permission required.`
            });
        }

        next();
    };
};

// Combined middleware for common permission checks
export const canManageInventory = [authenticate, checkPermission('canManageInventory')];
export const canRecordSales = [authenticate, checkPermission('canRecordSales')];
export const canViewReports = [authenticate, checkPermission('canViewReports')];
export const canManageUsers = [authenticate, checkPermission('canManageUsers')];
export const canManageExpenses = [authenticate, checkPermission('canManageExpenses')];
export const canViewProfits = [authenticate, checkPermission('canViewProfits')];