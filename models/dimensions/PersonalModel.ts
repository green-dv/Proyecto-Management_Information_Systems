import pool from '../../lib/db';

export class PersonalModel {
  static async extraerBD() {
    const query = `
        SELECT id_personal, ci, nombre, rol, email
        FROM schema_db.personal;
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
          SELECT id_personal, ci, nombre, rol, email
          FROM schema_db.personal;
        `),
        client.query(`SELECT id_personal, ci, nombre, rol, email FROM schema_dwh.dim_personal`)
      ]);

      const oltpData = oltpResult.rows;
      const dwhMap = new Map(dwhResult.rows.map(r => [r.id_personal, r]));

      await client.query('BEGIN');

      for (const item of oltpData) {
        const dwhItem = dwhMap.get(item.id_personal);

        if (!dwhItem) {
          // 3a. INSERT: No existe en DWH
          await client.query(
            `INSERT INTO schema_dwh.dim_personal (id_personal, ci, nombre, rol, email) VALUES ($1, $2, $3, $4, $5)`,
            [item.id_personal, item.ci, item.nombre, item.rol, item.email]
          );
        } else {
          // 2. COMPARAR: ¿Hay diferencias?
          const esDiferente = 
            item.ci !== dwhItem.ci ||
            item.nombre !== dwhItem.nombre ||
            item.rol !== dwhItem.rol ||
            item.email !== dwhItem.email;

          if (esDiferente) {
            await client.query(
              `UPDATE schema_dwh.dim_personal SET ci = $1, nombre = $2, rol = $3, email = $4 WHERE id_personal = $5`,
              [item.ci, item.nombre, item.rol, item.email, item.id_personal]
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