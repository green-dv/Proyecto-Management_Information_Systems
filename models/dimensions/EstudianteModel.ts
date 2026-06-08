import pool from '../../lib/db';

export class EstudianteModel {
  static async extraerBD() {
    const query = `
      SELECT id_estudiante, ci, nombre, apellido, email, zona, calle 
      FROM schema_db.estudiante;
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
          SELECT id_estudiante, ci, nombre, apellido, email, zona, calle 
          FROM schema_db.estudiante;
        `),
        client.query(`SELECT id_estudiante, ci, nombre, apellido, email, zona, calle FROM schema_dwh.dim_estudiante`)
      ]);

      const oltpData = oltpResult.rows;
      const dwhMap = new Map(dwhResult.rows.map(r => [r.id_estudiante, r]));

      await client.query('BEGIN');

      for (const item of oltpData) {
        const dwhItem = dwhMap.get(item.id_estudiante);

        if (!dwhItem) {
          // 3a. INSERT: No existe en DWH
          await client.query(
            `INSERT INTO schema_dwh.dim_estudiante (id_estudiante, ci, nombre, apellido, email, zona, calle) VALUES ($1, $2, $3, $4, $5, $6, $7)`,
            [item.id_estudiante, item.ci, item.nombre, item.apellido, item.email, item.zona, item.calle]
          );
        } else {
          // 2. COMPARAR: ¿Hay diferencias?
          const esDiferente = 
            item.ci !== dwhItem.ci ||
            item.nombre !== dwhItem.nombre ||
            item.apellido !== dwhItem.apellido ||
            item.email !== dwhItem.email ||
            item.zona !== dwhItem.zona ||
            item.calle !== dwhItem.calle;

          if (esDiferente) {
            await client.query(
              `UPDATE schema_dwh.dim_estudiante SET ci = $1, nombre = $2, apellido = $3, email = $4, zona = $5, calle = $6 WHERE id_estudiante = $7`,
              [item.ci, item.nombre, item.apellido, item.email, item.zona, item.calle, item.id_estudiante]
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