import express from 'express';
import { recordPosService, getPosServices } from '../controllers/posServiceController.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

router.post('/record-pos-sale', authenticate, recordPosService);
router.get('/get-pos-records', authenticate, getPosServices);

export default router;