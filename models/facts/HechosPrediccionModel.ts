import pool from '@/lib/db';

export class HechosPrediccionModel {
  static async syncHechos(data: any[]) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      for (const p of data) {
        // Usamos ON CONFLICT asumiendo que agregaste una columna 'id_prediccion_oltp'
        // o similar para identificar el registro de predicción original.
        await client.query(`
          INSERT INTO schema_dwh.hechos_prediccion_avance_rf 
          (id_tiempo, sk_estudiante, sk_modulo, probabilidad_exito, probabilidad_retraso, clase_predicha)
          VALUES ($1, $2, $3, $4, $5, $6)
          ON CONFLICT (id_hecho_prediccion) DO UPDATE SET 
            probabilidad_exito = EXCLUDED.probabilidad_exito,
            probabilidad_retraso = EXCLUDED.probabilidad_retraso,
            clase_predicha = EXCLUDED.clase_predicha;
        `, [p.id_tiempo, p.sk_estudiante, p.sk_modulo, p.prob_exito, p.prob_retraso, p.clase]);
      }
      await client.query('COMMIT');
    } finally { client.release(); }
  }
}