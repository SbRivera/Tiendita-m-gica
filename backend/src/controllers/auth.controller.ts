import { Request, Response, NextFunction } from 'express';
import { pool } from '../config/database';
import { User } from '../types';

/** GET /api/auth/users — lista todos los perfiles seleccionables en login */
export async function getLoginProfiles(req: Request, res: Response, next: NextFunction) {
  try {
    const [rows] = await pool.query<any[]>(
      'SELECT id, name, role FROM users WHERE is_active = 1 ORDER BY role DESC, name ASC'
    );
    res.json({ success: true, data: rows });
  } catch (e) {
    next(e);
  }
}

/** POST /api/auth/login — login sin contraseña: solo valida que el usuario exista */
export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const { userId } = req.body as { userId: number };
    if (!userId) {
      res.status(400).json({ success: false, message: 'userId requerido' });
      return;
    }
    const [rows] = await pool.query<any[]>(
      'SELECT id, name, role, is_active FROM users WHERE id = ? AND is_active = 1 LIMIT 1',
      [userId]
    );
    if (!rows.length) {
      res.status(404).json({ success: false, message: 'Usuario no encontrado o inactivo' });
      return;
    }
    const user: User = rows[0];
    // TODO: aquí se generaría el JWT cuando se implemente auth completa
    res.json({ success: true, data: user });
  } catch (e) {
    next(e);
  }
}
