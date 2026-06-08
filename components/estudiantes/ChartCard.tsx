// components/ChartCard.tsx
export default function ChartCard({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <div className="card">
      <div className="card-header">
        <h3 className="h3">{titulo}</h3>
      </div>
      <div className="card-body">
        {/* Aquí irá el componente de Recharts */}
        {children}
      </div>
    </div>
  );
}