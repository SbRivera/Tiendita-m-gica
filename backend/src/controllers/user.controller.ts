import { Request, Response, NextFunction } from 'express';
import { pool } from '../config/database';

/** GET /api/users */
export async function getAll(req: Request, res: Response, next: NextFunction) {
  try {
    const [rows] = await pool.query<any[]>(
      'SELECT id, name, role, is_active, created_at FROM users ORDER BY role DESC, name ASC'
    );
    res.json({ success: true, data: rows });
  } catch (e) { next(e); }
}

/** GET /api/users/:id */
export async function getOne(req: Request, res: Response, next: NextFunction) {
  try {
    const [rows] = await pool.query<any[]>(
      'SELECT id, name, role, is_active, created_at FROM users WHERE id = ?',
      [req.params.id]
    );
    if (!rows.length) { res.status(404).json({ success: false, message: 'Usuario no encontrado' }); return; }
    res.json({ success: true, data: rows[0] });
  } catch (e) { next(e); }
}

/** POST /api/users */
export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const { name, role } = req.body as { name: string; role: string };
    if (!name || !name.trim()) {
      res.status(400).json({ success: false, message: 'El nombre es requerido' }); return;
    }
    const validRole = role === 'admin' ? 'admin' : 'vendor';
    const [result] = await pool.query<any>(
      'INSERT INTO users (name, role) VALUES (?, ?)',
      [name.trim(), validRole]
    );
    res.status(201).json({ success: true, data: { id: result.insertId, name: name.trim(), role: validRole } });
  } catch (e) { next(e); }
}

/** PUT /api/users/:id */
export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    const { name, role, is_active } = req.body as { name?: string; role?: string; is_active?: number };
    const fields: string[] = [];
    const values: any[] = [];
    if (name !== undefined) { fields.push('name = ?'); values.push(name.trim()); }
    if (role !== undefined) { fields.push('role = ?'); values.push(role); }
    if (is_active !== undefined) { fields.push('is_active = ?'); values.push(is_active ? 1 : 0); }
    if (!fields.length) { res.status(400).json({ success: false, message: 'Nada que actualizar' }); return; }
    values.push(req.params.id);
    await pool.query(`UPDATE users SET ${fields.join(', ')} WHERE id = ?`, values);
    res.json({ success: true, message: 'Usuario actualizado' });
  } catch (e) { next(e); }
}

/** DELETE /api/users/:id */
export async function remove(req: Request, res: Response, next: NextFunction) {
  try {
    // Soft-delete: marcar como inactivo para no romper FKs
    await pool.query('UPDATE users SET is_active = 0 WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Usuario desactivado' });
  } catch (e) { next(e); }
}
