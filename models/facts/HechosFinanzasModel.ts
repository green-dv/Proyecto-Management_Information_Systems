import pool from '@/lib/db';

export class HechosFinanzasModel {
  static async syncHechos() {
    const client = await pool.connect();
    try {
      const { rows } = await client.query(`
        SELECT 
          p.id_pago AS id_pago_oltp, 
          dp.sk_personal, 
          de.sk_estudiante, 
          dt.id_tiempo, 
          dm.sk_modulo, 
          p.monto, 
          p.metodo_pago, 
          p.tipo_pago, 
          p.estado, 
          i.beca
        FROM schema_db.pago p
        INNER JOIN schema_db.inscripcion i ON p.id_inscripcion = i.id_inscripcion
        -- CORRECCIÓN: Join contra el ID original (Clave Natural) en la dimensión
        INNER JOIN schema_dwh.dim_personal dp ON p.id_personal = dp.id_personal
        INNER JOIN schema_dwh.dim_estudiante de ON i.id_estudiante = de.id_estudiante
        INNER JOIN schema_dwh.dim_modulo dm ON i.id_modulo = dm.id_modulo
        INNER JOIN schema_dwh.dim_tiempo dt ON dt.fecha = p.fecha_pago
      `);

      await client.query('BEGIN');
      for (const h of rows) {
        await client.query(`
          INSERT INTO schema_dwh.hechos_finanzas (id_pago_oltp, sk_personal, sk_estudiante, id_tiempo, sk_modulo, monto, tipo_pago, metodo_pago, estado, beca)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
          ON CONFLICT (id_pago_oltp) 
          DO UPDATE SET 
            monto = EXCLUDED.monto, 
            estado = EXCLUDED.estado,
            tipo_pago = EXCLUDED.tipo_pago,
            metodo_pago = EXCLUDED.metodo_pago,
            beca = EXCLUDED.beca;
        `, [h.id_pago_oltp, h.sk_personal, h.sk_estudiante, h.id_tiempo, h.sk_modulo, h.monto, h.tipo_pago, h.metodo_pago, h.estado, h.beca]);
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