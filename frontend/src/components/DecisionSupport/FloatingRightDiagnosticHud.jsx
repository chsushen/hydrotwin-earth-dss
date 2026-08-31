import React, { useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts';
import {
  MapPin,
  Building,
  CheckSquare,
  Square,
  Sparkles,
  ChevronRight,
  ChevronLeft,
} from 'lucide-react';

export default function FloatingRightDiagnosticHud({
  selectedCellData,
  currentFrame,
  currentRegion = 'wayanad',
  infrastructureList = [],
}) {
  const [isMinimized, setIsMinimized] = useState(false);
  const [tasks, setTasks] = useState([
    { id: 1, text: 'Track convective storm hyetograph across upper slopes', done: true },
    { id: 2, text: 'Pre-position emergency flood barriers at bridge crossings', done: true },
    { id: 3, text: 'Issue evacuation alert for downstream agricultural sectors', done: false },
    { id: 4, text: 'Inspect drainage culverts and pumping sluices for debris', done: false },
  ]);

  const toggleTask = (id) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
    );
  };

  const isMinxiong = currentRegion === 'minxiong';

  const displayInfra = infrastructureList.length > 0
    ? infrastructureList
    : (isMinxiong
        ? [
            { asset_id: '1', name: 'Minxiong Railway Station Underpass', water_depth_m: 0.48, status: 'CUTOFF_SUBMERGED', elevation_m: 32.5 },
            { asset_id: '2', name: 'Chiayi Christian Hospital', water_depth_m: 0.12, status: 'ALERT', elevation_m: 38.2 },
            { asset_id: '3', name: 'CCU Relief Gymnasium', water_depth_m: 0.02, status: 'SAFE', elevation_m: 54.0 },
            { asset_id: '4', name: 'Sanxing Creek Pump Station', water_depth_m: 0.22, status: 'ALERT', elevation_m: 31.0 },
          ]
        : [
            { asset_id: '1', name: 'Chooralmala River Bridge Bottleneck', water_depth_m: 0.42, status: 'CUTOFF_SUBMERGED', elevation_m: 812.0 },
            { asset_id: '2', name: 'Mundakkai Primary Health Centre', water_depth_m: 0.18, status: 'ALERT', elevation_m: 840.5 },
            { asset_id: '3', name: 'Meppadi GHSS Relief Hub', water_depth_m: 0.01, status: 'SAFE', elevation_m: 905.0 },
            { asset_id: '4', name: 'Kalpetta Emergency Command', water_depth_m: 0.00, status: 'SAFE', elevation_m: 940.0 },
          ]);

  if (isMinimized) {
    return (
      <button
        onClick={() => setIsMinimized(false)}
        style={{
          position: 'absolute',
          top: '112px',
          right: '16px',
          backgroundColor: 'rgba(15, 23, 42, 0.85)',
          backdropFilter: 'blur(12px)',
          border: '1px solid rgba(51, 65, 85, 0.8)',
          borderRadius: '8px',
          padding: '8px 12px',
          color: '#38BDF8',
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          cursor: 'pointer',
          boxShadow: '0 8px 24px rgba(0, 0, 0, 0.4)',
          zIndex: 40,
          fontSize: '11px',
          fontWeight: '700',
        }}
      >
        <ChevronLeft size={13} />
        <span>Diagnostics & HUD</span>
        <Sparkles size={13} />
      </button>
    );
  }

  return (
    <div
      style={{
        position: 'absolute',
        top: '112px',
        right: '16px',
        width: '330px',
        maxHeight: 'calc(100vh - 190px)',
        backgroundColor: 'rgba(15, 23, 42, 0.85)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        border: '1px solid rgba(51, 65, 85, 0.8)',
        borderRadius: '12px',
        padding: '12px',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.45)',
        color: '#F8FAFC',
        zIndex: 40,
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
        overflowY: 'auto',
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #1E293B', paddingBottom: '6px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Sparkles size={14} color="#38BDF8" />
          <span style={{ fontSize: '11px', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.04em', color: '#94A3B8' }}>
            Diagnostics & Decisions
          </span>
        </div>
        <button
          onClick={() => setIsMinimized(true)}
          title="Minimize HUD"
          style={{
            background: 'none',
            border: 'none',
            color: '#64748B',
            cursor: 'pointer',
            padding: '2px',
          }}
        >
          <ChevronRight size={14} />
        </button>
      </div>

      {/* 1. Cell Telemetry Inspector */}
      <div style={sectionBoxStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '11px', fontWeight: '700', color: '#F8FAFC' }}>
            <MapPin size={13} color="#38BDF8" />
            <span>
              {selectedCellData
                ? `Cell #${selectedCellData.row * 50 + selectedCellData.col} (r:${selectedCellData.row}, c:${selectedCellData.col})`
                : 'Cell Telemetry Inspector'}
            </span>
          </div>
          {selectedCellData && (
            <span
              style={{
                fontSize: '9px',
                fontWeight: '800',
                padding: '1px 5px',
                borderRadius: '3px',
                backgroundColor:
                  selectedCellData.current_risk === 'CRITICAL'
                    ? 'rgba(239, 68, 68, 0.2)'
                    : 'rgba(56, 189, 248, 0.2)',
                color: selectedCellData.current_risk === 'CRITICAL' ? '#EF4444' : '#38BDF8',
              }}
            >
              {selectedCellData.current_risk}
            </span>
          )}
        </div>

        {selectedCellData ? (
          <div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '4px', marginBottom: '6px' }}>
              <div style={statPill}>
                <span style={statLabel}>Depth (h)</span>
                <span style={statVal}>{selectedCellData.current_depth_m}m</span>
              </div>
              <div style={statPill}>
                <span style={statLabel}>Velocity (u)</span>
                <span style={statVal}>{selectedCellData.current_velocity_ms} m/s</span>
              </div>
              <div style={statPill}>
                <span style={statLabel}>Elevation (z)</span>
                <span style={statVal}>{selectedCellData.elevation_m}m</span>
              </div>
            </div>

            {/* Sparkline Hydrograph */}
            <div style={{ height: '70px', width: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={selectedCellData.hydrograph} margin={{ top: 2, right: 4, left: -30, bottom: 0 }}>
                  <XAxis dataKey="step" stroke="#64748B" fontSize={8} />
                  <YAxis stroke="#64748B" fontSize={8} />
                  <Tooltip contentStyle={{ backgroundColor: '#0F172A', fontSize: '9px', borderColor: '#334155' }} />
                  <Line type="monotone" name="Depth (m)" dataKey="depth_m" stroke="#38BDF8" strokeWidth={1.8} dot={false} />
                  <Line type="monotone" name="Velocity" dataKey="velocity_ms" stroke="#F59E0B" strokeWidth={1.2} strokeDasharray="3 3" dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        ) : (
          <div style={{ fontSize: '10px', color: '#64748B', fontStyle: 'italic', padding: '6px 0', textAlign: 'center' }}>
            Click any cell on the map to inspect local depth, velocity, and 50-step hydrograph curve.
          </div>
        )}
      </div>

      {/* 2. Critical Infrastructure Monitor */}
      <div style={sectionBoxStyle}>
        <div style={{ fontSize: '10px', fontWeight: '800', color: '#94A3B8', textTransform: 'uppercase', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '5px' }}>
          <Building size={12} color="#FBBF24" /> CRITICAL INFRASTRUCTURE STATUS
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {displayInfra.map((fac) => {
            const isSubmerged = fac.status === 'CUTOFF_SUBMERGED' || fac.water_depth_m >= 0.30;
            const isAlert = fac.status === 'ALERT' || (fac.water_depth_m >= 0.10 && fac.water_depth_m < 0.30);
            const statusLabel = isSubmerged ? 'CUTOFF / SUBMERGED' : isAlert ? 'ALERT' : 'OPERATIONAL';
            const statusColor = isSubmerged ? '#EF4444' : isAlert ? '#F59E0B' : '#10B981';

            return (
              <div
                key={fac.asset_id || fac.name}
                style={{
                  backgroundColor: 'rgba(15, 23, 42, 0.6)',
                  border: `1px solid ${isSubmerged ? 'rgba(239, 68, 68, 0.4)' : '#334155'}`,
                  borderRadius: '5px',
                  padding: '5px 8px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <div style={{ maxWidth: '190px' }}>
                  <div style={{ fontSize: '10px', fontWeight: '700', color: '#F8FAFC', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {fac.name}
                  </div>
                  <div style={{ fontSize: '9px', color: '#94A3B8' }}>
                    Depth: <b style={{ color: statusColor }}>{fac.water_depth_m}m</b> • Elev: {fac.elevation_m}m
                  </div>
                </div>
                <span
                  style={{
                    fontSize: '8px',
                    fontWeight: '900',
                    padding: '2px 5px',
                    borderRadius: '3px',
                    backgroundColor: `${statusColor}20`,
                    color: statusColor,
                    letterSpacing: '0.02em',
                  }}
                >
                  {statusLabel}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. Emergency Action Checklist */}
      <div style={sectionBoxStyle}>
        <div style={{ fontSize: '10px', fontWeight: '800', color: '#94A3B8', textTransform: 'uppercase', marginBottom: '6px' }}>
          EMERGENCY ACTION DIRECTIVES
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {tasks.map((t) => (
            <div
              key={t.id}
              onClick={() => toggleTask(t.id)}
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '6px',
                cursor: 'pointer',
                fontSize: '10px',
                color: t.done ? '#94A3B8' : '#F1F5F9',
                textDecoration: t.done ? 'line-through' : 'none',
              }}
            >
              {t.done ? (
                <CheckSquare size={13} color="#10B981" style={{ marginTop: '2px', flexShrink: 0 }} />
              ) : (
                <Square size={13} color="#64748B" style={{ marginTop: '2px', flexShrink: 0 }} />
              )}
              <span>{t.text}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const sectionBoxStyle = {
  backgroundColor: 'rgba(17, 24, 39, 0.7)',
  border: '1px solid #1E293B',
  borderRadius: '8px',
  padding: '8px',
};

const statPill = {
  backgroundColor: 'rgba(15, 23, 42, 0.8)',
  border: '1px solid #334155',
  borderRadius: '5px',
  padding: '3px 6px',
  display: 'flex',
  flexDirection: 'column',
};

const statLabel = {
  fontSize: '8px',
  color: '#94A3B8',
  textTransform: 'uppercase',
};

const statVal = {
  fontSize: '11px',
  fontWeight: '800',
  color: '#F8FAFC',
};
