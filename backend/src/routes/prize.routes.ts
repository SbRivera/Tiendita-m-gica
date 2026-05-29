import { Router } from 'express';
import * as ctrl from '../controllers/prize.controller';

const router = Router();

router.get('/',     ctrl.getAll);
router.post('/spin', ctrl.spin);

export default router;
