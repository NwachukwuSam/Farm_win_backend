import * as saleService from '../services/saleService.js';

export const recordSale = async (req, res) => {
    try {
        const { itemId, quantity, paymentMethod } = req.body;

        if (!itemId || !quantity || !paymentMethod) {
            return res.status(400).json({
                success: false,
                message: 'Please provide all required fields'
            });
        }

        const sale = await saleService.recordSale(req.body, req.user.id);

        res.status(201).json({
            success: true,
            message: 'Sale recorded successfully',
            sale
        });

    } catch (error) {
        console.error('Record sale error:', error);
        if (error.message === 'Item not found') {
            return res.status(404).json({
                success: false,
                message: 'Item not found'
            });
        }
        if (error.message.startsWith('Insufficient inventory')) {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};
