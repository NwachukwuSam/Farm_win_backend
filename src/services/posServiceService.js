import PosService from '../models/PosService.js';

export const recordPosService = async (serviceData, userId) => {
    const { transactionType, transactionAmount, serviceCharge, serviceChargePaymentMethod, transactionMethod } = serviceData;

    const posService = new PosService({
        transactionType,
        transactionAmount,
        serviceCharge,
        serviceChargePaymentMethod,
        transactionMethod,
        processedBy: userId
    });

    await posService.save();
    return posService;
};

export const getAllPosServices = async (filters = {}) => {
    return await PosService.find(filters)
        .populate('processedBy', 'firstName lastName email')
        .sort({ createdAt: -1 });
};