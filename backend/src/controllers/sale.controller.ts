import { Request, Response, NextFunction } from 'express';
import { pool } from '../config/database';
import { SaleItem } from '../types';

const POINTS_PER_QUARTER = 1;     // 1 punto por cada $0.50
const POINTS_THRESHOLD   = 10;    // puntos necesarios para la ruleta
const QUARTER_VALUE      = 0.50;

/** POST /api/sales — registra una venta completa */
export async function create(req: Request, res: Response, next: NextFunction) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const { vendor_id, client_id, items } = req.body as {
      vendor_id: number;
      client_id?: number;
      items: SaleItem[];
    };

    if (!vendor_id || !items?.length) {
      res.status(400).json({ success: false, message: 'vendor_id e items son requeridos' });
      await conn.rollback();
      return;
    }

    // Verificar stock y calcular total
    let total = 0;
    for (const item of items) {
      const [rows] = await conn.query<any[]>(
        'SELECT price, stock FROM products WHERE id = ? AND is_active = 1',
        [item.product_id]
      );
      if (!rows.length) {
        await conn.rollback();
        res.status(400).json({ success: false, message: `Producto ${item.product_id} no disponible` });
        return;
      }
      if (rows[0].stock < item.quantity) {
        await conn.rollback();
        res.status(400).json({ success: false, message: `Stock insuficiente para producto ${item.product_id}` });
        return;
      }
      total += rows[0].price * item.quantity;
    }

    // Insertar venta
    const [saleResult] = await conn.query<any>(
      'INSERT INTO sales (vendor_id, client_id, total) VALUES (?, ?, ?)',
      [vendor_id, client_id || null, total]
    );
    const saleId = saleResult.insertId;

    // Insertar items y descontar stock
    for (const item of items) {
      const [pRows] = await conn.query<any[]>('SELECT price FROM products WHERE id = ?', [item.product_id]);
      await conn.query(
        'INSERT INTO sale_items (sale_id, product_id, quantity, unit_price) VALUES (?, ?, ?, ?)',
        [saleId, item.product_id, item.quantity, pRows[0].price]
      );
      await conn.query(
        'UPDATE products SET stock = stock - ? WHERE id = ?',
        [item.quantity, item.product_id]
      );
    }

    // Sistema de puntos
    let newPoints  = 0;
    let totalPoints = 0;
    let prizeTrigger = false;

    if (client_id) {
      const earnedPoints = Math.floor(total / QUARTER_VALUE) * POINTS_PER_QUARTER;
      if (earnedPoints > 0) {
        await conn.query(
          'INSERT INTO points_history (client_id, sale_id, points_added) VALUES (?, ?, ?)',
          [client_id, saleId, earnedPoints]
        );
        await conn.query(
          'UPDATE clients SET points = points + ? WHERE id = ?',
          [earnedPoints, client_id]
        );
      }
      const [cRows] = await conn.query<any[]>('SELECT points FROM clients WHERE id = ?', [client_id]);
      totalPoints = cRows[0]?.points || 0;
      newPoints   = earnedPoints;

      if (totalPoints >= POINTS_THRESHOLD) {
        prizeTrigger = true;
      }
    }

    await conn.commit();
    res.status(201).json({
      success: true,
      data: { saleId, total, newPoints, totalPoints, prizeTrigger },
    });
  } catch (e) {
    await conn.rollback();
    next(e);
  } finally {
    conn.release();
  }
}

/** GET /api/sales — historial */
export async function getAll(_req: Request, res: Response, next: NextFunction) {
  try {
    const [rows] = await pool.query<any[]>(`
      SELECT s.id, s.total, s.created_at,
             u.name AS vendor_name, c.name AS client_name
      FROM sales s
      JOIN users u ON u.id = s.vendor_id
      LEFT JOIN clients c ON c.id = s.client_id
      ORDER BY s.created_at DESC
      LIMIT 200
    `);
    res.json({ success: true, data: rows });
  } catch (e) { next(e); }
}

/** GET /api/sales/:id */
export async function getOne(req: Request, res: Response, next: NextFunction) {
  try {
    const [sale] = await pool.query<any[]>('SELECT * FROM sales WHERE id = ?', [req.params.id]);
    if (!sale.length) { res.status(404).json({ success: false, message: 'Venta no encontrada' }); return; }
    const [items] = await pool.query<any[]>(
      `SELECT si.*, p.name AS product_name
       FROM sale_items si JOIN products p ON p.id = si.product_id
       WHERE si.sale_id = ?`,
      [req.params.id]
    );
    res.json({ success: true, data: { ...sale[0], items } });
  } catch (e) { next(e); }
}
