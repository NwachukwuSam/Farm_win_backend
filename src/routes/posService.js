import express from 'express';
import { recordPosService, getPosServices } from '../controllers/posServiceController.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

router.post('/', authenticate, recordPosService);
router.get('/', authenticate, getPosServices);

export default router;