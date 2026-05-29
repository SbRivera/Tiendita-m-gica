import { Router } from 'express';
import * as ctrl from '../controllers/product.controller';
import { upload } from '../middleware/upload.middleware';

const router = Router();

router.get('/categories',       ctrl.getCategories);
router.post('/categories',      ctrl.createCategory);
router.get('/',                 ctrl.getAll);
router.get('/:id',              ctrl.getOne);
router.post('/',   upload.single('image'), ctrl.create);
router.put('/:id', upload.single('image'), ctrl.update);
router.delete('/:id',           ctrl.remove);

export default router;
