// components/estudiantes/HistoryTable.tsx
export default function HistoryTable({ modulos }: { modulos: any[] }) {
  return (
    <div className="card">
      <div className="card-header">
        <h3 className="h3">Historial Académico</h3>
      </div>
      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Módulo</th>
              <th>Tipo</th>
              <th>Promedio</th>
            </tr>
          </thead>
          <tbody>
            {/* CORRECCIÓN: Añadimos el 'index' y lo concatenamos en el key */}
            {modulos.map((m, index) => (
              <tr key={`${m.id_modulo}-${index}`}>
                <td>{m.id_modulo}</td>
                <td>{m.nombre}</td>
                <td><span className="badge badge-navy">{m.tipo_modulo || m.tipo}</span></td>
                <td>{m.promedio_modulo}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}