import React from 'react';
import { Activity, Server, Cpu, Database, Wifi, Radio, Layers } from 'lucide-react';

export default function SystemHealthBar({ currentFrame }) {
  const healthGauges = [
    { name: 'Backend Services', pct: 100, icon: Server, color: '#10B981' },
    { name: 'FastAPI REST Gateway', pct: 98, icon: Database, color: '#10B981' },
    { name: 'PINN Surrogate AI', pct: 96, icon: Cpu, color: '#38BDF8' },
    { name: 'Manning Hydro Engine', pct: 100, icon: Activity, color: '#10B981' },
    { name: 'Telemetry WebSocket', pct: 99, icon: Wifi, color: '#10B981' },
    { name: 'Edge IoT Hardware', pct: 97, icon: Radio, color: '#34D399' },
  ];

  const totalCells = 8487;
  const floodedCells = currentFrame?.inundated_cells_count || 1240;
  const avgDepth = currentFrame?.mean_depth_m || 0.45;
  const maxDepth = currentFrame?.max_depth_m || 2.85;
  const highRiskArea = currentFrame?.high_risk_area_km2 || 0.38;

  return (
    <div
      style={{
        backgroundColor: '#070D1E',
        borderTop: '1px solid #1E293B',
        borderBottom: '1px solid #1E293B',
        padding: '8px 16px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: '16px',
        flexWrap: 'wrap',
      }}
    >
      {/* Simulation Summary KPIs */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Layers size={14} color="#38BDF8" />
          <span style={{ fontSize: '11px', color: '#94A3B8', fontWeight: '700', textTransform: 'uppercase' }}>
            Domain Mesh:
          </span>
          <strong style={{ fontSize: '12px', color: '#F8FAFC' }}>{totalCells.toLocaleString()} Cells</strong>
        </div>

        <div style={separatorStyle} />

        <div style={{ fontSize: '11px', color: '#CBD5E1' }}>
          Flooded: <strong style={{ color: '#FCD34D' }}>{floodedCells}</strong>
        </div>

        <div style={separatorStyle} />

        <div style={{ fontSize: '11px', color: '#CBD5E1' }}>
          Avg Depth: <strong style={{ color: '#38BDF8' }}>{avgDepth}m</strong>
        </div>

        <div style={separatorStyle} />

        <div style={{ fontSize: '11px', color: '#CBD5E1' }}>
          Peak Depth: <strong style={{ color: maxDepth > 1.5 ? '#EF4444' : '#38BDF8' }}>{maxDepth}m</strong>
        </div>

        <div style={separatorStyle} />

        <div style={{ fontSize: '11px', color: '#CBD5E1' }}>
          High-Risk Area: <strong style={{ color: '#F87171' }}>{highRiskArea} km²</strong>
        </div>
      </div>

      {/* System Health Gauges */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <span style={{ fontSize: '10px', color: '#64748B', fontWeight: '800', textTransform: 'uppercase' }}>
          System Health:
        </span>
        {healthGauges.map((g) => {
          const Icon = g.icon;
          return (
            <div
              key={g.name}
              title={`${g.name}: ${g.pct}% Operational`}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                backgroundColor: '#111C38',
                border: '1px solid #1E293B',
                borderRadius: '6px',
                padding: '2px 6px',
                fontSize: '10px',
              }}
            >
              <Icon size={11} color={g.color} />
              <span style={{ color: '#94A3B8' }}>{g.name.split(' ')[0]}</span>
              <strong style={{ color: g.color }}>{g.pct}%</strong>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const separatorStyle = {
  width: '1px',
  height: '14px',
  backgroundColor: '#334155',
};
