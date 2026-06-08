import pool from '../../lib/db';

export class DocenteModel {
  static async extraerBD() {
    const query = `
        SELECT id_docente, ci, nombres, apellidos, email, zona, 
            nivel_certificacion, especialidad 
        FROM schema_db.docente;
    `;
    const result = await pool.query(query);
    return result.rows;
  }

  static async syncDimension() {
    const client = await pool.connect();
    try {
      // 1. EXTRACT: Obtenemos ambos conjuntos de datos
      const [oltpResult, dwhResult] = await Promise.all([
        client.query(`
          SELECT id_docente, ci, nombres, apellidos, email, zona, 
              nivel_certificacion, especialidad 
          FROM schema_db.docente;
        `),
        client.query(`SELECT id_docente, ci, nombres, apellidos, email, zona, nivel_certificacion, especialidad FROM schema_dwh.dim_docente`)
      ]);

      const oltpData = oltpResult.rows;
      const dwhMap = new Map(dwhResult.rows.map(r => [r.id_docente, r]));

      await client.query('BEGIN');

      for (const item of oltpData) {
        const dwhItem = dwhMap.get(item.id_docenteo);

        if (!dwhItem) {
          // 3a. INSERT: No existe en DWH
          await client.query(
            `INSERT INTO schema_dwh.dim_docente (id_docente, ci, nombres, apellidos, email, zona, nivel_certificacion, especialidad) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
            [item.id_docente, item.ci, item.nombres, item.apellidos, item.email, item.zona, item.nivel_certificacion, item.especialidad]
          );
        } else {
          // 2. COMPARAR: ¿Hay diferencias?
          const esDiferente = 
            item.ci !== dwhItem.ci ||
            item.nombres !== dwhItem.nombres ||
            item.apellidos !== dwhItem.apellidos ||
            item.email !== dwhItem.email ||
            item.nivel_certificacion !== dwhItem.nivel_certificacion||
            item.especialidad !== dwhItem.especialidad;

          if (esDiferente) {
            await client.query(
              `UPDATE schema_dwh.dim_docente SET ci = $1, nombres = $2, apellidos = $3, email = $4, zona = $5, nivel_certificacion = $6, especialidad = $7 WHERE id_docente = $8`,
              [item.ci, item.nombres, item.apellidos, item.email, item.zona, item.nivel_certificacion, item.especialidad,item.id_docente]
            );
          }
        }
      }
      await client.query('COMMIT');
      return { success: true, processed: oltpData.length };
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }
}