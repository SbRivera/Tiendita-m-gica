import { Router } from 'express';
import * as ctrl from '../controllers/sale.controller';

const router = Router();

router.get('/',    ctrl.getAll);
router.get('/:id', ctrl.getOne);
router.post('/',   ctrl.create);

export default router;
