import React from 'react';
import {
  Waves,
  AlertTriangle,
  CloudRain,
  Activity,
  Target,
  ShieldCheck,
  Radio,
  Clock,
  TrendingUp,
} from 'lucide-react';

export default function KpiCardsRow({
  currentFrame,
  currentStep = 0,
  totalSteps = 50,
  sensorCount = 8,
}) {
  const floodedCells = currentFrame?.inundated_cells_count || 1240;
  const criticalCells = currentFrame?.risk_distribution?.critical || 142;
  const avgRainfall = currentFrame?.rainfall_intensity_mm_h || 120.0;
  const avgDepth = currentFrame?.mean_depth_m || 0.45;
  const maxDepth = currentFrame?.max_depth_m || 2.85;
  const pdeResidual = currentFrame?.ai_confidence?.pde_mass_residual || 0.041;
  const physicsScore = currentFrame?.ai_confidence?.physics_consistency_score || 96.4;

  const activeAlerts = criticalCells > 0 ? `${criticalCells} Critical` : 'Safe';
  const alertColor = criticalCells > 0 ? '#EF4444' : '#10B981';
  const alertBg = criticalCells > 0 ? 'rgba(239, 68, 68, 0.15)' : 'rgba(16, 185, 129, 0.15)';

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(8, 1fr)',
        gap: '8px',
        padding: '8px 18px',
        backgroundColor: '#090D16',
        borderBottom: '1px solid #1E293B',
        flexShrink: 0,
      }}
    >
      {/* 1. Flooded Cells */}
      <div style={cardStyle}>
        <div style={topRowStyle}>
          <span style={labelStyle}>Flooded Cells</span>
          <Waves size={13} color="#06B6D4" />
        </div>
        <div style={valRowStyle}>
          <span style={{ fontSize: '17px', fontWeight: '900', color: '#F8FAFC' }}>
            {floodedCells.toLocaleString()}
          </span>
          <span style={{ fontSize: '9px', color: '#10B981', display: 'flex', alignItems: 'center', gap: '2px', fontWeight: '700' }}>
            <TrendingUp size={10} /> +{(floodedCells * 0.012).toFixed(0)}/t
          </span>
        </div>
        <span style={subStyle}>Active inundation grid</span>
      </div>

      {/* 2. Active Alerts */}
      <div style={{ ...cardStyle, borderColor: criticalCells > 0 ? 'rgba(239, 68, 68, 0.4)' : '#1E293B' }}>
        <div style={topRowStyle}>
          <span style={labelStyle}>Active Alerts</span>
          <AlertTriangle size={13} color={alertColor} />
        </div>
        <div style={valRowStyle}>
          <span style={{ fontSize: '15px', fontWeight: '900', color: alertColor }}>
            {activeAlerts}
          </span>
          <span
            style={{
              fontSize: '8px',
              fontWeight: '800',
              padding: '1px 5px',
              borderRadius: '3px',
              backgroundColor: alertBg,
              color: alertColor,
            }}
          >
            {criticalCells > 0 ? 'TRIGGERED' : 'SAFE'}
          </span>
        </div>
        <span style={subStyle}>Wading limit &gt;0.3m</span>
      </div>

      {/* 3. Avg Rainfall */}
      <div style={cardStyle}>
        <div style={topRowStyle}>
          <span style={labelStyle}>Avg Rainfall</span>
          <CloudRain size={13} color="#60A5FA" />
        </div>
        <div style={valRowStyle}>
          <span style={{ fontSize: '17px', fontWeight: '900', color: '#60A5FA' }}>
            {avgRainfall.toFixed(1)} <span style={{ fontSize: '10px', fontWeight: '600' }}>mm/h</span>
          </span>
        </div>
        <span style={subStyle}>Hyetograph intensity</span>
      </div>

      {/* 4. Avg Water Depth */}
      <div style={cardStyle}>
        <div style={topRowStyle}>
          <span style={labelStyle}>Avg Water Depth</span>
          <Activity size={13} color="#C084FC" />
        </div>
        <div style={valRowStyle}>
          <span style={{ fontSize: '17px', fontWeight: '900', color: '#C084FC' }}>
            {avgDepth.toFixed(2)} <span style={{ fontSize: '10px', fontWeight: '600' }}>m</span>
          </span>
          <span style={{ fontSize: '9px', color: '#94A3B8' }}>Pk: {maxDepth}m</span>
        </div>
        <span style={subStyle}>Surface hydraulic head</span>
      </div>

      {/* 5. Highest Risk Cell */}
      <div style={cardStyle}>
        <div style={topRowStyle}>
          <span style={labelStyle}>Highest Risk Cell</span>
          <Target size={13} color="#EF4444" />
        </div>
        <div style={valRowStyle}>
          <span style={{ fontSize: '14px', fontWeight: '900', color: '#F87171' }}>
            Cell #1128
          </span>
          <span style={{ fontSize: '10px', fontWeight: '800', color: '#EF4444' }}>
            98.5%
          </span>
        </div>
        <span style={subStyle}>Channel bottleneck</span>
      </div>

      {/* 6. AI Confidence & UQ */}
      <div style={cardStyle}>
        <div style={topRowStyle}>
          <span style={labelStyle}>AI Confidence & UQ</span>
          <ShieldCheck size={13} color="#10B981" />
        </div>
        <div style={valRowStyle}>
          <span style={{ fontSize: '16px', fontWeight: '900', color: physicsScore > 90 ? '#10B981' : '#F59E0B' }}>
            {physicsScore}%
          </span>
          <span style={{ fontSize: '9px', color: '#94A3B8', fontFamily: "'JetBrains Mono', monospace" }}>
            ℛ: {pdeResidual.toFixed(3)}
          </span>
        </div>
        <span style={subStyle}>Shallow water residual</span>
      </div>

      {/* 7. IoT Sensors */}
      <div style={cardStyle}>
        <div style={topRowStyle}>
          <span style={labelStyle}>IoT Sensors</span>
          <Radio size={13} color="#10B981" />
        </div>
        <div style={valRowStyle}>
          <span style={{ fontSize: '17px', fontWeight: '900', color: '#10B981' }}>
            {sensorCount}/8
          </span>
          <span style={{ fontSize: '9px', color: '#10B981', fontWeight: '800' }}>ONLINE</span>
        </div>
        <span style={subStyle}>1.0 Hz edge streaming</span>
      </div>

      {/* 8. Simulation Time */}
      <div style={cardStyle}>
        <div style={topRowStyle}>
          <span style={labelStyle}>Simulation Time</span>
          <Clock size={13} color="#F59E0B" />
        </div>
        <div style={valRowStyle}>
          <span style={{ fontSize: '15px', fontWeight: '900', color: '#F59E0B', fontFamily: "'JetBrains Mono', monospace" }}>
            T+{String(currentStep).padStart(2, '0')}
          </span>
          <span style={{ fontSize: '9px', color: '#94A3B8' }}>/ T+{totalSteps - 1}</span>
        </div>
        <span style={subStyle}>{currentFrame?.time_label || '+00:00h'}</span>
      </div>
    </div>
  );
}

const cardStyle = {
  background: '#111827',
  border: '1px solid #1E293B',
  borderRadius: '8px',
  padding: '8px 10px',
  display: 'flex',
  flexDirection: 'column',
  gap: '2px',
};

const topRowStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
};

const labelStyle = {
  fontSize: '10px',
  fontWeight: '700',
  color: '#94A3B8',
  textTransform: 'uppercase',
  letterSpacing: '0.03em',
};

const valRowStyle = {
  display: 'flex',
  alignItems: 'baseline',
  justifyContent: 'space-between',
  marginTop: '2px',
};

const subStyle = {
  fontSize: '9px',
  color: '#64748B',
};
