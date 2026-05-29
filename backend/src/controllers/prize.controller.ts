import { Request, Response, NextFunction } from 'express';
import { pool } from '../config/database';

const POINTS_THRESHOLD = 10;

/** POST /api/prizes/spin — registra un premio tras girar la ruleta */
export async function spin(req: Request, res: Response, next: NextFunction) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const { client_id, vendor_id, product_id } = req.body as {
      client_id: number;
      vendor_id: number;
      product_id: number;
    };

    if (!client_id || !vendor_id || !product_id) {
      res.status(400).json({ success: false, message: 'client_id, vendor_id y product_id son requeridos' });
      await conn.rollback();
      return;
    }

    // Verificar que el cliente tiene suficientes puntos
    const [clientRows] = await conn.query<any[]>('SELECT points FROM clients WHERE id = ?', [client_id]);
    if (!clientRows.length || clientRows[0].points < POINTS_THRESHOLD) {
      res.status(400).json({ success: false, message: 'El cliente no tiene suficientes puntos' });
      await conn.rollback();
      return;
    }

    // Verificar que el producto tiene stock
    const [prodRows] = await conn.query<any[]>(
      'SELECT id, name, stock FROM products WHERE id = ? AND is_active = 1',
      [product_id]
    );
    if (!prodRows.length || prodRows[0].stock < 1) {
      res.status(400).json({ success: false, message: 'El producto no está disponible como premio' });
      await conn.rollback();
      return;
    }

    // Descontar 10 puntos al cliente
    await conn.query('UPDATE clients SET points = points - ? WHERE id = ?', [POINTS_THRESHOLD, client_id]);

    // Descontar 1 unidad del producto
    await conn.query('UPDATE products SET stock = stock - 1 WHERE id = ?', [product_id]);

    // Registrar en prize_history
    const [result] = await conn.query<any>(
      `INSERT INTO prize_history (client_id, vendor_id, product_id, points_used)
       VALUES (?, ?, ?, ?)`,
      [client_id, vendor_id, product_id, POINTS_THRESHOLD]
    );

    await conn.commit();
    res.status(201).json({
      success: true,
      data: {
        prizeId: result.insertId,
        productName: prodRows[0].name,
        pointsUsed: POINTS_THRESHOLD,
      },
    });
  } catch (e) {
    await conn.rollback();
    next(e);
  } finally {
    conn.release();
  }
}

/** GET /api/prizes — historial de premios */
export async function getAll(_req: Request, res: Response, next: NextFunction) {
  try {
    const [rows] = await pool.query<any[]>(`
      SELECT ph.id, ph.points_used, ph.created_at,
             c.name  AS client_name,
             u.name  AS vendor_name,
             p.name  AS product_name, p.image_url AS product_image
      FROM prize_history ph
      JOIN clients  c ON c.id = ph.client_id
      JOIN users    u ON u.id = ph.vendor_id
      JOIN products p ON p.id = ph.product_id
      ORDER BY ph.created_at DESC
      LIMIT 200
    `);
    res.json({ success: true, data: rows });
  } catch (e) { next(e); }
}
