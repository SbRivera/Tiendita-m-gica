import { Router } from 'express';
import authRoutes    from './auth.routes';
import userRoutes    from './user.routes';
import productRoutes from './product.routes';
import clientRoutes  from './client.routes';
import saleRoutes    from './sale.routes';
import prizeRoutes   from './prize.routes';

const router = Router();

router.use('/auth',     authRoutes);
router.use('/users',    userRoutes);
router.use('/products', productRoutes);
router.use('/clients',  clientRoutes);
router.use('/sales',    saleRoutes);
router.use('/prizes',   prizeRoutes);

export default router;
