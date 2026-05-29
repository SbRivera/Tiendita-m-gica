import { Router } from 'express';
import * as ctrl from '../controllers/auth.controller';

const router = Router();

router.get('/users', ctrl.getLoginProfiles);
router.post('/login', ctrl.login);

export default router;
