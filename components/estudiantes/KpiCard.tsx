// components/KpiCard.tsx
export default function KpiCard({ titulo, valor, delta, esUp }: { 
  titulo: string; 
  valor: string; 
  delta?: string; 
  esUp?: boolean 
}) {
  return (
    <div className="card card-stat">
      <div className="stat-value">{valor}</div>
      <div className="stat-label">{titulo}</div>
      {delta && (
        <div className={`stat-delta ${esUp ? 'up' : 'down'}`}>
          {delta}
        </div>
      )}
    </div>
  );
}