import { Request, Response, NextFunction } from 'express';
import { pool } from '../config/database';

/** GET /api/clients */
export async function getAll(_req: Request, res: Response, next: NextFunction) {
  try {
    const [rows] = await pool.query<any[]>('SELECT * FROM clients ORDER BY name ASC');
    res.json({ success: true, data: rows });
  } catch (e) { next(e); }
}

/** GET /api/clients/:id */
export async function getOne(req: Request, res: Response, next: NextFunction) {
  try {
    const [rows] = await pool.query<any[]>('SELECT * FROM clients WHERE id = ?', [req.params.id]);
    if (!rows.length) { res.status(404).json({ success: false, message: 'Cliente no encontrado' }); return; }
    res.json({ success: true, data: rows[0] });
  } catch (e) { next(e); }
}

/** POST /api/clients */
export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const { name, phone } = req.body as { name: string; phone?: string };
    if (!name?.trim()) { res.status(400).json({ success: false, message: 'name requerido' }); return; }
    const [result] = await pool.query<any>(
      'INSERT INTO clients (name, phone) VALUES (?, ?)',
      [name.trim(), phone?.trim() || null]
    );
    res.status(201).json({ success: true, data: { id: result.insertId, name: name.trim(), phone: phone || null, points: 0 } });
  } catch (e) { next(e); }
}

/** PUT /api/clients/:id */
export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    const { name, phone } = req.body as { name?: string; phone?: string };
    const fields: string[] = [];
    const values: any[] = [];
    if (name !== undefined) { fields.push('name = ?'); values.push(name.trim()); }
    if (phone !== undefined) { fields.push('phone = ?'); values.push(phone.trim() || null); }
    if (!fields.length) { res.status(400).json({ success: false, message: 'Nada que actualizar' }); return; }
    values.push(req.params.id);
    await pool.query(`UPDATE clients SET ${fields.join(', ')} WHERE id = ?`, values);
    res.json({ success: true, message: 'Cliente actualizado' });
  } catch (e) { next(e); }
}

/** DELETE /api/clients/:id */
export async function remove(req: Request, res: Response, next: NextFunction) {
  try {
    await pool.query('DELETE FROM clients WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Cliente eliminado' });
  } catch (e) { next(e); }
}

/** GET /api/clients/:id/points-history */
export async function getPointsHistory(req: Request, res: Response, next: NextFunction) {
  try {
    const [rows] = await pool.query<any[]>(
      `SELECT ph.*, s.total AS sale_total
       FROM points_history ph
       JOIN sales s ON s.id = ph.sale_id
       WHERE ph.client_id = ?
       ORDER BY ph.created_at DESC`,
      [req.params.id]
    );
    res.json({ success: true, data: rows });
  } catch (e) { next(e); }
}
