import { Router } from 'express';
import { getPrice } from "../controllers/priceControllers";

const router = Router();

router.get('/:symbol', getPrice);

export default router;