import { Router } from 'express';
import * as ctrl from '../controllers/client.controller';

const router = Router();

router.get('/',                        ctrl.getAll);
router.get('/:id',                     ctrl.getOne);
router.post('/',                       ctrl.create);
router.put('/:id',                     ctrl.update);
router.delete('/:id',                  ctrl.remove);
router.get('/:id/points-history',      ctrl.getPointsHistory);

export default router;
