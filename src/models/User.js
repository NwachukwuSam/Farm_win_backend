import { Schema, model } from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new Schema({
    firstName: {
        type: String,
        required: true,
        trim: true
    },
    lastName: {
        type: String,
        required: true,
        trim: true
    },
    username: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
        minlength: 3,
        maxlength: 20
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    password: {
        type: String,
        required: true
    },
    phoneNumber: {
        type: String,
        required: true
    },
    picture: {
        type: String,
        default: ''
    },
    role: {
        type: String,
        enum: ['admin', 'sales_staff', 'accountant', 'manager'],
        default: 'sales_staff',
        required: true
    },
    permissions: {
        canManageInventory: { type: Boolean, default: false },
        canRecordSales: { type: Boolean, default: true },
        canViewReports: { type: Boolean, default: false },
        canManageUsers: { type: Boolean, default: false },
        canManageExpenses: { type: Boolean, default: false },
        canViewProfits: { type: Boolean, default: false }
    },
    isActive: {
        type: Boolean,
        default: true
    },
    lastLogin: {
        type: Date
    }
}, {
    timestamps: true
});

// Set permissions based on role
userSchema.pre('save', function(next) {
    if (this.isModified('role')) {
        switch (this.role) {
            case 'admin':
                this.permissions = {
                    canManageInventory: true,
                    canRecordSales: true,
                    canViewReports: true,
                    canManageUsers: true,
                    canManageExpenses: true,
                    canViewProfits: true
                };
                break;
            case 'sales_staff':
                this.permissions = {
                    canManageInventory: false,
                    canRecordSales: true,
                    canViewReports: false,
                    canManageUsers: false,
                    canManageExpenses: false,
                    canViewProfits: false
                };
                break;
            case 'accountant':
            case 'manager':
                this.permissions = {
                    canManageInventory: true,
                    canRecordSales: true,
                    canViewReports: true,
                    canManageUsers: false,
                    canManageExpenses: true,
                    canViewProfits: true
                };
                break;
        }
    }
    next();
});

userSchema.pre('save', async function (next) {
    if (!this.isModified('password')) return next();
    this.password = await bcrypt.hash(this.password, 12);
    next();
});

userSchema.methods.comparePassword = async function (candidatePassword) {
    return await bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.updateLastLogin = function() {
    this.lastLogin = new Date();
    return this.save();
};

export default model('User', userSchema);
