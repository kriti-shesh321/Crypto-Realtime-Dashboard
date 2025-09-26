import { Router } from 'express';
import { createAlert, listAlerts } from '../controllers/alertControllers';
import { requireAuth } from '../middleware/auth';

const router = Router();

router.post('/', requireAuth, createAlert);
router.get('/', requireAuth, listAlerts);

export default router;