import * as posServiceService from '../services/posServiceService.js';

export const recordPosService = async (req, res) => {
    try {
        const { transactionType, transactionAmount, serviceCharge, serviceChargePaymentMethod, transactionMethod } = req.body;

        if (!transactionType || !transactionAmount || !serviceCharge || !serviceChargePaymentMethod || !transactionMethod) {
            return res.status(400).json({
                success: false,
                message: 'Please provide all required fields'
            });
        }

        const posService = await posServiceService.recordPosService(req.body, req.user.id);

        res.status(201).json({
            success: true,
            message: 'POS service transaction recorded successfully',
            posService
        });

    } catch (error) {
        console.error('Record POS service error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

export const getPosServices = async (req, res) => {
    try {
        const posServices = await posServiceService.getAllPosServices();
        
        res.json({
            success: true,
            posServices
        });
    } catch (error) {
        console.error('Get POS services error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};