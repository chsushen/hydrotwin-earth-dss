import React from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import { X, MapPin, Mountain, Activity, Waves, Gauge } from 'lucide-react';

export default function CellInspectorModal({ cellData, onClose }) {
  if (!cellData) return null;

  const {
    row,
    col,
    lat,
    lon,
    elevation_m,
    slope_deg,
    current_depth_m,
    peak_depth_m,
    current_velocity_ms,
    peak_velocity_ms,
    current_risk,
    hydrograph = [],
  } = cellData;

  const riskColor =
    current_risk === 'CRITICAL' ? '#EF4444' : current_risk === 'ALERT' ? '#F59E0B' : '#10B981';

  return (
    <div
      style={{
        position: 'absolute',
        top: '16px',
        right: '16px',
        width: '460px',
        maxWidth: '90vw',
        backgroundColor: 'rgba(15, 23, 42, 0.95)',
        backdropFilter: 'blur(12px)',
        border: '1px solid rgba(51, 65, 85, 0.9)',
        borderRadius: '12px',
        padding: '14px 16px',
        color: '#F8FAFC',
        zIndex: 1100,
        boxShadow: '0 12px 40px rgba(0, 0, 0, 0.6)',
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <MapPin size={16} color="#38BDF8" />
          <h3 style={{ margin: 0, fontSize: '13px', fontWeight: '800', textTransform: 'uppercase' }}>
            Computational Cell Inspector (r:{row}, c:{col})
          </h3>
        </div>
        <button
          onClick={onClose}
          style={{
            background: 'none',
            border: 'none',
            color: '#94A3B8',
            cursor: 'pointer',
            padding: '2px',
          }}
        >
          <X size={16} />
        </button>
      </div>

      {/* Spatial Metadata Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '6px', marginBottom: '12px' }}>
        <div style={kpiBoxStyle}>
          <span style={{ fontSize: '9px', color: '#94A3B8' }}>Elevation</span>
          <span style={{ fontSize: '13px', fontWeight: '800', color: '#FCD34D' }}>{elevation_m}m</span>
        </div>
        <div style={kpiBoxStyle}>
          <span style={{ fontSize: '9px', color: '#94A3B8' }}>Slope</span>
          <span style={{ fontSize: '13px', fontWeight: '800', color: '#CBD5E1' }}>{slope_deg}°</span>
        </div>
        <div style={kpiBoxStyle}>
          <span style={{ fontSize: '9px', color: '#94A3B8' }}>Peak Depth</span>
          <span style={{ fontSize: '13px', fontWeight: '800', color: '#38BDF8' }}>{peak_depth_m}m</span>
        </div>
        <div style={kpiBoxStyle}>
          <span style={{ fontSize: '9px', color: '#94A3B8' }}>Hazard Tier</span>
          <span style={{ fontSize: '11px', fontWeight: '800', color: riskColor }}>{current_risk}</span>
        </div>
      </div>

      <div style={{ fontSize: '10px', color: '#64748B', marginBottom: '8px' }}>
        GPS: {lat.toFixed(4)}°N, {lon.toFixed(4)}°E • Local Velocity: {current_velocity_ms} m/s (Peak: {peak_velocity_ms} m/s)
      </div>

      {/* 50-Step Local Hydrograph Time-Series */}
      <div style={{ fontSize: '10px', color: '#94A3B8', fontWeight: '700', marginBottom: '4px' }}>
        LOCAL 50-STEP TEMPORAL HYDROGRAPH (t0 → t49)
      </div>
      <div style={{ height: '140px', width: '100%' }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={hydrograph} margin={{ top: 5, right: 10, left: -25, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis dataKey="step" stroke="#64748B" fontSize={9} />
            <YAxis stroke="#64748B" fontSize={9} />
            <Tooltip
              contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '6px', fontSize: '11px' }}
            />
            <Legend wrapperStyle={{ fontSize: '10px', paddingTop: '4px' }} />
            <Line
              type="monotone"
              name="Depth (m)"
              dataKey="depth_m"
              stroke="#38BDF8"
              strokeWidth={2}
              dot={false}
            />
            <Line
              type="monotone"
              name="Velocity (m/s)"
              dataKey="velocity_ms"
              stroke="#F59E0B"
              strokeWidth={1.5}
              strokeDasharray="3 3"
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

const kpiBoxStyle = {
  backgroundColor: '#1E293B',
  border: '1px solid #334155',
  borderRadius: '6px',
  padding: '6px',
  display: 'flex',
  flexDirection: 'column',
  gap: '2px',
};
