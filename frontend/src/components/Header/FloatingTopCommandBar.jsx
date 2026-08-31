import React from 'react';
import {
  Waves,
  Globe,
  CloudLightning,
  Activity,
  RotateCcw,
  Cpu,
  Server,
  Radio,
} from 'lucide-react';

export default function FloatingTopCommandBar({
  currentRegion = 'wayanad',
  onChangeRegion,
  onOpenGlobalBenchmark,
  onTriggerScenario,
  isSimulating,
}) {
  const isMinxiong = currentRegion === 'minxiong';

  const handleQuickTrigger = (type) => {
    if (type === 'CLOUDBURST') {
      onTriggerScenario({
        scenario_type: 'WAYANAD_CLOUDBURST',
        rainfall_rate_mm_h: isMinxiong ? 190.0 : 180.0,
        breach_volume_m3: 0.0,
        duration_hours: 24,
        steps: 50,
      });
    } else if (type === 'RIVER_STAGE') {
      onTriggerScenario({
        scenario_type: 'CHOORALMALA_DEBRIS_FLOW',
        rainfall_rate_mm_h: 140.0,
        breach_volume_m3: isMinxiong ? 95000.0 : 150000.0,
        duration_hours: 24,
        steps: 50,
      });
    } else if (type === 'RESET') {
      onTriggerScenario({
        scenario_type: 'WAYANAD_CLOUDBURST',
        rainfall_rate_mm_h: 60.0,
        breach_volume_m3: 0.0,
        duration_hours: 24,
        steps: 50,
      });
    }
  };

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
        borderRadius: '12px',
        padding: '8px 16px',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.45)',
        color: '#F8FAFC',
      }}
    >
      {/* 1. Left: Minimalist Branding & Compact Status Pills */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div
            style={{
              width: '30px',
              height: '30px',
              borderRadius: '8px',
              background: 'linear-gradient(135deg, #0284C7, #0EA5E9, #38BDF8)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              boxShadow: '0 0 12px rgba(14, 165, 233, 0.5)',
            }}
          >
            <Waves size={17} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ fontSize: '15px', fontWeight: '900', letterSpacing: '-0.02em', color: '#F8FAFC' }}>
                HydroTwin<span style={{ color: '#38BDF8' }}>™</span>
              </span>
              <span
                style={{
                  width: '7px',
                  height: '7px',
                  borderRadius: '50%',
                  backgroundColor: '#10B981',
                  boxShadow: '0 0 8px #10B981',
                  display: 'inline-block',
                }}
                title="Live Hydrodynamic Core: Active"
              />
            </div>
          </div>
        </div>

        {/* Compact Operational Status Pills */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <div style={pillStyle}>
            <Cpu size={11} color="#38BDF8" />
            <span>PINN Engine: <strong style={{ color: '#38BDF8' }}>42ms</strong></span>
          </div>

          <div style={pillStyle}>
            <Activity size={11} color="#10B981" />
            <span>PDE Physics: <strong style={{ color: '#10B981' }}>Active</strong></span>
          </div>

          <div style={pillStyle}>
            <Radio size={11} color="#34D399" />
            <span>Telemetry: <strong style={{ color: '#34D399' }}>Synced</strong></span>
          </div>
        </div>
      </div>

      {/* 2. Center: Floating Segmented Region Toggle */}
      <div
        style={{
          display: 'flex',
          backgroundColor: '#090E1A',
          border: '1px solid #1E293B',
          borderRadius: '8px',
          padding: '3px',
          gap: '3px',
        }}
      >
        <button
          onClick={() => onChangeRegion('wayanad')}
          style={{
            ...regionTabStyle,
            backgroundColor: currentRegion === 'wayanad' ? '#0284C7' : 'transparent',
            color: currentRegion === 'wayanad' ? '#FFFFFF' : '#94A3B8',
            boxShadow: currentRegion === 'wayanad' ? '0 2px 8px rgba(2, 132, 199, 0.4)' : 'none',
          }}
        >
          Wayanad, Kerala (India)
        </button>

        <button
          onClick={() => onChangeRegion('minxiong')}
          style={{
            ...regionTabStyle,
            backgroundColor: currentRegion === 'minxiong' ? '#0284C7' : 'transparent',
            color: currentRegion === 'minxiong' ? '#FFFFFF' : '#94A3B8',
            boxShadow: currentRegion === 'minxiong' ? '0 2px 8px rgba(2, 132, 199, 0.4)' : 'none',
          }}
        >
          Minxiong, Taiwan
        </button>
      </div>

      {/* 3. Right: Active Scenario Triggers & Global Benchmark */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        {/* Scenario Quick Buttons */}
        <div style={{ display: 'flex', gap: '4px' }}>
          <button
            onClick={() => handleQuickTrigger('CLOUDBURST')}
            disabled={isSimulating}
            title="Trigger Extreme Cloudburst Scenario"
            style={{
              ...scenarioBtnStyle,
              backgroundColor: 'rgba(239, 68, 68, 0.18)',
              borderColor: 'rgba(239, 68, 68, 0.4)',
              color: '#F87171',
            }}
          >
            <CloudLightning size={12} />
            <span>Extreme Cloudburst</span>
          </button>

          <button
            onClick={() => handleQuickTrigger('RIVER_STAGE')}
            disabled={isSimulating}
            title="Trigger River Surge Overtopping"
            style={{
              ...scenarioBtnStyle,
              backgroundColor: 'rgba(245, 158, 11, 0.18)',
              borderColor: 'rgba(245, 158, 11, 0.4)',
              color: '#FBBF24',
            }}
          >
            <Waves size={12} />
            <span>River Surge</span>
          </button>

          <button
            onClick={() => handleQuickTrigger('RESET')}
            disabled={isSimulating}
            title="Reset Simulation Domain"
            style={{
              ...scenarioBtnStyle,
              backgroundColor: 'rgba(148, 163, 184, 0.15)',
              borderColor: '#334155',
              color: '#CBD5E1',
            }}
          >
            <RotateCcw size={12} />
            <span>Reset</span>
          </button>
        </div>

        {/* Global Benchmark Modal Launcher */}
        <button
          onClick={onOpenGlobalBenchmark}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '5px',
            backgroundColor: '#1E293B',
            border: '1px solid #38BDF8',
            borderRadius: '6px',
            padding: '5px 11px',
            color: '#38BDF8',
            fontSize: '11px',
            fontWeight: '700',
            cursor: 'pointer',
            transition: 'all 0.15s ease',
          }}
        >
          <Globe size={13} />
          <span>10-Dataset Benchmark Suite</span>
        </button>
      </div>
    </div>
  );
}

const pillStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '5px',
  fontSize: '10px',
  backgroundColor: 'rgba(17, 24, 39, 0.8)',
  border: '1px solid #1E293B',
  borderRadius: '9999px',
  padding: '3px 9px',
  color: '#94A3B8',
  fontFamily: "'JetBrains Mono', monospace",
};

const regionTabStyle = {
  border: 'none',
  borderRadius: '6px',
  padding: '5px 12px',
  fontSize: '11px',
  fontWeight: '700',
  cursor: 'pointer',
  transition: 'all 0.15s ease',
};

const scenarioBtnStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '4px',
  border: '1px solid',
  borderRadius: '6px',
  padding: '5px 9px',
  fontSize: '10px',
  fontWeight: '700',
  cursor: 'pointer',
  transition: 'all 0.15s ease',
};
