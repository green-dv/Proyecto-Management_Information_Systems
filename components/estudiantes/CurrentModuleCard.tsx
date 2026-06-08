// components/estudiantes/CurrentModuleCard.tsx
export default function CurrentModuleCard({ modulo }: { modulo: any }) {
  return (
    // La clase h-full es vital para que ocupe las 3 filas del grid
    <div className="card h-full flex flex-col"> 
      <div className="card-header border-none pb-0">
        <h3 className="text-label">Módulo Actual</h3>
      </div>
      
      {/* mt-auto empuja el contenido hacia abajo si quieres que quede centrado o distribuido */}
      <div className="card-body flex flex-col flex-1 justify-center">
        <div className="text-display mb-8">
          {modulo?.nombre_modulo || "No tienes módulos inscritos."}
        </div>
        
        <div className="flex gap-12 mt-auto">
          <div>
            <p className="text-label">Docente</p>
            <p className="h3 mt-1">{modulo?.docente_nombres || "-"} {modulo?.docente_apellidos || ""}</p>
          </div>
          <div>
            <p className="text-label">Aula</p>
            <p className="h3 mt-1">{modulo?.aula || "-"}</p>
          </div>
        </div>
      </div>
    </div>
  );
}