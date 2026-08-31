import React from 'react';
import {
  Waves,
  CloudRain,
  Activity,
  Gauge,
  ShieldCheck,
  Clock,
} from 'lucide-react';

export default function FloatingTelemetryRibbon({
  currentFrame,
  currentStep = 0,
  totalSteps = 50,
}) {
  const floodedArea = currentFrame?.inundated_area_km2 || 1.12;
  const floodedCells = currentFrame?.inundated_cells_count || 1240;
  const rainRate = currentFrame?.rainfall_intensity_mm_h || 120.0;
  const maxDepth = currentFrame?.max_depth_m || 2.85;
  const peakVelocity = currentFrame?.peak_velocity_ms || 4.6;
  const pdeResidual = currentFrame?.ai_confidence?.pde_mass_residual || 0.041;
  const physicsScore = currentFrame?.ai_confidence?.physics_consistency_score || 98.4;
  const timeLabel = currentFrame?.time_label || `+${(currentStep * 0.48).toFixed(1)}h`;

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: 'rgba(15, 23, 42, 0.85)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        border: '1px solid rgba(51, 65, 85, 0.8)',
        borderRadius: '10px',
        padding: '6px 18px',
        boxShadow: '0 6px 24px rgba(0, 0, 0, 0.35)',
        color: '#F8FAFC',
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: '11px',
      }}
    >
      {/* 1. Inundated Area */}
      <div style={telemetryItemStyle}>
        <Waves size={13} color="#38BDF8" />
        <span style={labelStyle}>Inundated Area:</span>
        <strong style={{ color: '#F8FAFC', fontSize: '12px' }}>{floodedArea} km²</strong>
        <span style={subLabelStyle}>({floodedCells.toLocaleString()} cells)</span>
      </div>

      <div style={dividerStyle} />

      {/* 2. Precipitation */}
      <div style={telemetryItemStyle}>
        <CloudRain size={13} color="#60A5FA" />
        <span style={labelStyle}>Precipitation:</span>
        <strong style={{ color: '#60A5FA', fontSize: '12px' }}>{rainRate.toFixed(1)} mm/h</strong>
      </div>

      <div style={dividerStyle} />

      {/* 3. Max Depth (h_max) */}
      <div style={telemetryItemStyle}>
        <Activity size={13} color="#C084FC" />
        <span style={labelStyle}>Max Depth (h_max):</span>
        <strong style={{ color: maxDepth >= 0.3 ? '#EF4444' : '#C084FC', fontSize: '12px' }}>
          {maxDepth.toFixed(2)} m
        </strong>
      </div>

      <div style={dividerStyle} />

      {/* 4. Mean Velocity (u) */}
      <div style={telemetryItemStyle}>
        <Gauge size={13} color="#FBBF24" />
        <span style={labelStyle}>Mean Velocity (u):</span>
        <strong style={{ color: '#FBBF24', fontSize: '12px' }}>{peakVelocity.toFixed(1)} m/s</strong>
      </div>

      <div style={dividerStyle} />

      {/* 5. AI Physics UQ Score */}
      <div style={telemetryItemStyle}>
        <ShieldCheck size={13} color="#10B981" />
        <span style={labelStyle}>AI Physics UQ Score:</span>
        <strong style={{ color: physicsScore > 90 ? '#34D399' : '#F59E0B', fontSize: '12px' }}>
          {physicsScore}%
        </strong>
        <span style={subLabelStyle}>(ℛ: {pdeResidual.toFixed(3)})</span>
      </div>

      <div style={dividerStyle} />

      {/* 6. Temporal Index */}
      <div style={telemetryItemStyle}>
        <Clock size={13} color="#38BDF8" />
        <span style={labelStyle}>Temporal Index:</span>
        <strong style={{ color: '#38BDF8', fontSize: '12px' }}>
          Step T_{currentStep} / T_{totalSteps - 1}
        </strong>
        <span style={subLabelStyle}>({timeLabel})</span>
      </div>
    </div>
  );
}

const telemetryItemStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '6px',
};

const labelStyle = {
  color: '#94A3B8',
  fontSize: '10px',
  fontFamily: "'Inter', sans-serif",
  fontWeight: '600',
  textTransform: 'uppercase',
  letterSpacing: '0.03em',
};

const subLabelStyle = {
  color: '#64748B',
  fontSize: '10px',
};

const dividerStyle = {
  width: '1px',
  height: '14px',
  backgroundColor: '#334155',
};
