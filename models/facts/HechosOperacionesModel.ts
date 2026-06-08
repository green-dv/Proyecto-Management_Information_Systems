import pool from '@/lib/db';

export class HechosOperacionesModel {
  static async syncHechos() {
    const client = await pool.connect();
    try {
      const { rows } = await client.query(`
        SELECT 
          i.id_inscripcion AS id_inscripcion_oltp, -- Clave de control
          dt.id_tiempo, 
          de.sk_estudiante, 
          dm.sk_modulo, 
          dd.sk_docente, 
          da.sk_aula, 
          1 AS cantidad_inscritos -- Es 1 porque es una fila por alumno inscrito
        FROM schema_db.inscripcion i
        INNER JOIN schema_db.asignacion_academica aa ON i.id_modulo = aa.id_modulo
        -- CORRECCIÓN: JOIN contra la clave natural (), NO contra la sk_
        INNER JOIN schema_dwh.dim_estudiante de ON i.id_estudiante = de.id_estudiante
        INNER JOIN schema_dwh.dim_modulo dm ON i.id_modulo = dm.id_modulo
        INNER JOIN schema_dwh.dim_docente dd ON aa.id_docente = dd.id_docente
        INNER JOIN schema_dwh.dim_aula da ON aa.id_aula = da.id_aula
        INNER JOIN schema_dwh.dim_tiempo dt ON dt.fecha = i.fecha_inscripcion
      `);

      await client.query('BEGIN');
      for (const h of rows) {
        await client.query(`
          INSERT INTO schema_dwh.hechos_operaciones_academicas 
          (id_inscripcion_oltp, id_tiempo, sk_estudiante, sk_modulo, sk_docente, sk_aula, cantidad_inscritos)
          VALUES ($1, $2, $3, $4, $5, $6, $7)
          ON CONFLICT (id_inscripcion_oltp) 
          DO UPDATE SET 
            sk_docente = EXCLUDED.sk_docente,
            sk_aula = EXCLUDED.sk_aula; 
        `, [h.id_inscripcion_oltp, h.id_tiempo, h.sk_estudiante, h.sk_modulo, h.sk_docente, h.sk_aula, h.cantidad_inscritos]);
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