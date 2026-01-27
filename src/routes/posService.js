import express from 'express';
import { recordPosService, getPosServices, getPosServiceTotals, getDetailedPosBreakdown, getPosAnalytics } from '../controllers/posServiceController.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// router.post('/record-pos-sale', authenticate, recordPosService);
// router.get('/get-pos-records', authenticate, getPosServices);
// router.get('/totals', authenticate, getPosServiceTotals);
// router.get('/breakdown', authenticate, getDetailedPosBreakdown);
// router.get('/analytics/:period?', authenticate, getPosAnalytics);

router.post('/record-pos-sale', authenticate, recordPosService);
router.get('/get-pos-records', authenticate, getPosServices);
router.get('/totals', authenticate, getPosServiceTotals);
router.get('/breakdown', authenticate, getDetailedPosBreakdown);
router.get('/analytics/:period?', authenticate, getPosAnalytics);



export default router;