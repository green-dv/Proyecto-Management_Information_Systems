import pool from '@/lib/db';

export class HechosMaterialModel {
  static async syncHechos() {
    const client = await pool.connect();
    try {
      const { rows } = await client.query(`
        SELECT 
          t.id_transaccion AS id_transaccion_oltp, dp.sk_personal, de.sk_estudiante, 
          dt.id_tiempo, dl.sk_libro, t.nro_recibo, t.precio, 1 AS cantidad
        FROM schema_db.transaccion_libro t
        -- CORRECCIÓN: Join contra el ID original de la dimensión, NO contra el sk_
        INNER JOIN schema_dwh.dim_personal dp ON t.id_personal = dp.id_personal
        INNER JOIN schema_dwh.dim_estudiante de ON t.id_estudiante = de.id_estudiante
        INNER JOIN schema_dwh.dim_libro dl ON t.id_libro = dl.id_libro
        INNER JOIN schema_dwh.dim_tiempo dt ON dt.fecha = t.fecha_transaccion
      `);

      await client.query('BEGIN');
      for (const h of rows) {
        await client.query(`
          INSERT INTO schema_dwh.hechos_material_didactico (id_transaccion_oltp, sk_personal, sk_estudiante, id_tiempo, sk_libro, nro_recibo, precio_venta, cantidad)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
          ON CONFLICT (id_transaccion_oltp) DO UPDATE SET precio_venta = EXCLUDED.precio_venta;
        `, [h.id_transaccion_oltp, h.sk_personal, h.sk_estudiante, h.id_tiempo, h.sk_libro, h.nro_recibo, h.precio, h.cantidad]);
      }
      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally { 
      client.release(); 
    }
  }
}