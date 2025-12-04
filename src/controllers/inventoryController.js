import * as inventoryService from '../services/inventoryService.js';

export const addItem = async (req, res) => {
    try {
        const { name, quantity, costPrice, sellingPrice } = req.body;

        if (!name || quantity === undefined || !costPrice || !sellingPrice) {
            return res.status(400).json({
                success: false,
                message: 'Please provide all required fields'
            });
        }

        const newItem = await inventoryService.addItem(req.body);

        res.status(201).json({
            success: true,
            message: 'Inventory item added successfully',
            item: newItem
        });
    } catch (error) {
        console.error('Add item error:', error);
        if (error.code === 11000) {
            return res.status(400).json({
                success: false,
                message: 'Inventory item with this name already exists'
            });
        }
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

export const updateQuantity = async (req, res) => {
    try {
        const { id } = req.params;
        const { quantityToAdd } = req.body;

        if (!quantityToAdd || quantityToAdd <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Please provide a valid quantity to add'
            });
        }

        const item = await inventoryService.updateQuantity(id, quantityToAdd);

        res.json({
            success: true,
            message: 'Inventory quantity updated successfully',
            item
        });
    } catch (error) {
        console.error('Update quantity error:', error);
        if (error.message === 'Item not found') {
            return res.status(404).json({
                success: false,
                message: 'Item not found'
            });
        }
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

export const updateItem = async (req, res) => {
    try {
        const { id } = req.params;
        const item = await inventoryService.updateItem(id, req.body);

        res.json({
            success: true,
            message: 'Inventory item updated successfully',
            item
        });
    } catch (error) {
        console.error('Update item error:', error);
        if (error.message === 'Item not found') {
            return res.status(404).json({
                success: false,
                message: 'Item not found'
            });
        }
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};


export const getItems = async (req, res) => {
    try {
        const items = await inventoryService.getAllItems();
        res.json({
            success: true,
            items
        });
    } catch (error) {
        console.error('Get items error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};
