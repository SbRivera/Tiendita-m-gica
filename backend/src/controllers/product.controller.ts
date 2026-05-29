import { Request, Response, NextFunction } from 'express';
import { pool } from '../config/database';
import { env } from '../config/env';
import path from 'path';
import fs from 'fs';

const imageUrl = (filename: string) => `${env.appUrl}/uploads/products/${filename}`;

/** GET /api/products */
export async function getAll(req: Request, res: Response, next: NextFunction) {
  try {
    const { active } = req.query;
    let sql = `
      SELECT p.*, c.name AS category_name
      FROM products p
      LEFT JOIN categories c ON c.id = p.category_id
    `;
    const values: any[] = [];
    if (active === '1') { sql += ' WHERE p.is_active = 1'; }
    sql += ' ORDER BY p.name ASC';
    const [rows] = await pool.query<any[]>(sql, values);
    res.json({ success: true, data: rows });
  } catch (e) { next(e); }
}

/** GET /api/products/:id */
export async function getOne(req: Request, res: Response, next: NextFunction) {
  try {
    const [rows] = await pool.query<any[]>(
      `SELECT p.*, c.name AS category_name
       FROM products p LEFT JOIN categories c ON c.id = p.category_id
       WHERE p.id = ?`,
      [req.params.id]
    );
    if (!rows.length) { res.status(404).json({ success: false, message: 'Producto no encontrado' }); return; }
    res.json({ success: true, data: rows[0] });
  } catch (e) { next(e); }
}

/** POST /api/products */
export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const { name, description, category_id, price, stock, is_active } = req.body;
    if (!name || !price) {
      res.status(400).json({ success: false, message: 'name y price son requeridos' }); return;
    }
    const file = (req as any).file as Express.Multer.File | undefined;
    const imgUrl = file ? imageUrl(file.filename) : null;
    const [result] = await pool.query<any>(
      `INSERT INTO products (name, description, category_id, price, stock, image_url, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [name.trim(), description || null, category_id || 1, parseFloat(price), parseInt(stock || '0'), imgUrl, is_active === '0' ? 0 : 1]
    );
    res.status(201).json({ success: true, data: { id: result.insertId } });
  } catch (e) { next(e); }
}

/** PUT /api/products/:id */
export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    const { name, description, category_id, price, stock, is_active } = req.body;
    const file = (req as any).file as Express.Multer.File | undefined;

    const fields: string[] = [];
    const values: any[] = [];

    if (name !== undefined)        { fields.push('name = ?');        values.push(name.trim()); }
    if (description !== undefined) { fields.push('description = ?'); values.push(description); }
    if (category_id !== undefined) { fields.push('category_id = ?'); values.push(category_id); }
    if (price !== undefined)       { fields.push('price = ?');       values.push(parseFloat(price)); }
    if (stock !== undefined)       { fields.push('stock = ?');       values.push(parseInt(stock)); }
    if (is_active !== undefined)   { fields.push('is_active = ?');   values.push(is_active === '0' || is_active === 0 ? 0 : 1); }

    if (file) {
      // Borrar imagen anterior
      const [existing] = await pool.query<any[]>('SELECT image_url FROM products WHERE id = ?', [req.params.id]);
      if (existing.length && existing[0].image_url) {
        const oldFile = path.join(env.uploadsDir, 'products', path.basename(existing[0].image_url));
        if (fs.existsSync(oldFile)) fs.unlinkSync(oldFile);
      }
      fields.push('image_url = ?');
      values.push(imageUrl(file.filename));
    }

    if (!fields.length) { res.status(400).json({ success: false, message: 'Nada que actualizar' }); return; }
    values.push(req.params.id);
    await pool.query(`UPDATE products SET ${fields.join(', ')} WHERE id = ?`, values);
    res.json({ success: true, message: 'Producto actualizado' });
  } catch (e) { next(e); }
}

/** DELETE /api/products/:id */
export async function remove(req: Request, res: Response, next: NextFunction) {
  try {
    await pool.query('UPDATE products SET is_active = 0 WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Producto desactivado' });
  } catch (e) { next(e); }
}

/** GET /api/products/categories */
export async function getCategories(_req: Request, res: Response, next: NextFunction) {
  try {
    const [rows] = await pool.query<any[]>('SELECT * FROM categories ORDER BY name ASC');
    res.json({ success: true, data: rows });
  } catch (e) { next(e); }
}

/** POST /api/products/categories */
export async function createCategory(req: Request, res: Response, next: NextFunction) {
  try {
    const { name } = req.body as { name: string };
    if (!name) { res.status(400).json({ success: false, message: 'name requerido' }); return; }
    const [result] = await pool.query<any>('INSERT INTO categories (name) VALUES (?)', [name.trim()]);
    res.status(201).json({ success: true, data: { id: result.insertId, name: name.trim() } });
  } catch (e) { next(e); }
}
