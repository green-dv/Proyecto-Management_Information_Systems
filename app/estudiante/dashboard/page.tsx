'use client';
import { useEffect, useState } from 'react';
import { 
  ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, Radar, Tooltip,
  LineChart, Line, XAxis, YAxis, CartesianGrid
} from 'recharts';

import KpiCard from '@/components/estudiantes/KpiCard';
import ChartCard from '@/components/estudiantes/ChartCard';
import CurrentModuleCard from '@/components/estudiantes/CurrentModuleCard';
import HistoryTable from '@/components/estudiantes/HistoryTable';

export default function DashboardPage() {
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Llamamos a la API para obtener toda la información del estudiante
    fetch('/api/estudiante/dashboard')
      .then((res) => res.json())
      .then((res) => {
        if (res.exito) {
          setDashboardData(res.data);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error cargando el dashboard", err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return <div className="p-8 text-gray-500">Cargando tu panel de estudiante...</div>;
  }

  if (!dashboardData) {
    return <div className="p-8 text-red-500">Error al cargar los datos.</div>;
  }

  // 1. Preparamos los datos para el gráfico de Líneas (Evolución)
  // Utilizamos el arreglo 'rendimiento' que ya viene formateado desde la API
  let lineChartData = dashboardData.rendimiento.map((item: any) => ({
    nombre: item.nombre,
    promedio: parseFloat(item.promedio) || 0
  }));

  // TRUCO: Si solo hay 1 módulo completado, el gráfico de líneas no dibuja nada.
  // Añadimos un punto de partida simulado para que se vea la curva de crecimiento.
  if (lineChartData.length === 1) {
    lineChartData = [
      { nombre: 'Inicio', promedio: 0 },
      ...lineChartData
    ];
  }

  // 2. Preparamos los datos para el gráfico de Radar (Último módulo completado)
  const ultimoModulo = dashboardData.modulosPasados[dashboardData.modulosPasados.length - 1];
  
  const radarData = ultimoModulo ? [
    { subject: 'Writing', A: parseFloat(ultimoModulo.writing) || 0 },
    { subject: 'Grammar', A: parseFloat(ultimoModulo.grammar) || 0 },
    { subject: 'Vocabulary', A: parseFloat(ultimoModulo.vocabulary) || 0 },
    { subject: 'Listening', A: parseFloat(ultimoModulo.listening) || 0 },
    { subject: 'Speaking', A: parseFloat(ultimoModulo.speaking) || 0 },
  ] : [];

  return (
    <div className="animate-fade-in space-y-6">
      <h1 className="h1 mb-6">Panel de Estudiante</h1>

      {/* SECCIÓN 1: KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <KpiCard 
          titulo="Promedio General" 
          valor={dashboardData.promedioGeneral} 
        />
        <KpiCard 
          titulo="Módulo Destacado" 
          valor={dashboardData.moduloDestacado.nombre} 
          delta={dashboardData.moduloDestacado.estado} 
          esUp={true} 
        />
        <KpiCard 
          titulo="Progreso Total" 
          valor={`${dashboardData.progresoPorcentaje}%`} 
        />
      </div>

      {/* SECCIÓN 2: Tarjeta Actual e Historial */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <CurrentModuleCard modulo={dashboardData.moduloActual} />
        <HistoryTable modulos={dashboardData.modulosPasados} />
      </div>
      
      {/* SECCIÓN 3: Gráficos de Rendimiento */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
        
        {/* Gráfico de Radar */}
        <ChartCard titulo="Habilidades (Último Módulo)">
          {/* SOLUCIÓN: Usar style en línea y QUITAR el flex */}
          <div style={{ width: '100%', height: 300 }} className="mt-4">
            {radarData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData}>
                  <PolarGrid stroke="#DDE3F0" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: '#5C6B8A', fontSize: 12 }} />
                  <Radar dataKey="A" stroke="#E03030" fill="#E03030" fillOpacity={0.4} />
                  <Tooltip />
                </RadarChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-gray-400 text-sm text-center pt-10">No hay suficientes notas para generar el gráfico.</p>
            )}
          </div>
        </ChartCard>

        {/* Gráfico de Líneas */}
        <ChartCard titulo="Evolución de Rendimiento">
          {/* SOLUCIÓN: Usar style en línea y QUITAR el flex */}
          <div style={{ width: '100%', height: 300 }} className="mt-4">
            {lineChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={lineChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EEF1F8" />
                  <XAxis dataKey="nombre" tick={{ fill: '#8A97B8', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fill: '#8A97B8', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 16px rgba(17, 28, 66, 0.12)' }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="promedio" 
                    stroke="#1C2B5E" 
                    strokeWidth={3}
                    dot={{ fill: '#E03030', strokeWidth: 2, r: 4 }} 
                    activeDot={{ r: 6 }} 
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-gray-400 text-sm text-center pt-10">El historial de rendimiento está vacío.</p>
            )}
          </div>
        </ChartCard>

      </div>
    </div>
  );
}