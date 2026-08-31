import React, { useState } from 'react';
import { ShieldAlert, CloudRain, Navigation, PlayCircle, Loader2, Mountain } from 'lucide-react';

export default function CommandPanel({
  presetScenarios = [],
  onTriggerScenario,
  isSimulating,
  onComputeEvacuation,
  isRouting,
  selectedOrigin,
  evacuationPlan,
}) {
  const [selectedScenarioId, setSelectedScenarioId] = useState('scenario_wayanad_2024_cloudburst');
  const [customRainfall, setCustomRainfall] = useState(160);
  const [breachVolume, setBreachVolume] = useState(0);

  const handleRunScenario = () => {
    const preset = presetScenarios.find((s) => s.id === selectedScenarioId);
    onTriggerScenario({
      scenario_type: preset ? preset.scenario_type : 'WAYANAD_CLOUDBURST',
      rainfall_rate_mm_h: customRainfall,
      breach_volume_m3: breachVolume,
      duration_hours: 24,
    });
  };

  return (
    <div
      style={{
        backgroundColor: '#0F172A',
        border: '1px solid #1E293B',
        borderRadius: '12px',
        padding: '14px',
        color: '#F8FAFC',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <Mountain size={18} color="#38BDF8" />
        <h3 style={{ margin: 0, fontSize: '14px', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
          Wayanad Monsoon Disaster Command
        </h3>
      </div>

      {/* Scenario Preset Selector */}
      <div>
        <label style={{ fontSize: '11px', fontWeight: '600', color: '#94A3B8', marginBottom: '4px', display: 'block' }}>
          Select Calibration Scenario
        </label>
        <select
          value={selectedScenarioId}
          onChange={(e) => {
            setSelectedScenarioId(e.target.value);
            const preset = presetScenarios.find((s) => s.id === e.target.value);
            if (preset) {
              setCustomRainfall(preset.rainfall_rate_mm_h);
              setBreachVolume(preset.breach_volume_m3 || 0);
            }
          }}
          style={{
            width: '100%',
            backgroundColor: '#1E293B',
            border: '1px solid #334155',
            borderRadius: '6px',
            color: '#F1F5F9',
            padding: '8px',
            fontSize: '12px',
            cursor: 'pointer',
          }}
        >
          {presetScenarios.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </div>

      {/* Custom Rainfall Slider */}
      <div>
        <label style={{ fontSize: '11px', color: '#94A3B8', display: 'flex', justifyContent: 'space-between', marginBottom: '2px' }}>
          <span>Monsoon Precipitation Rate</span>
          <b style={{ color: customRainfall > 100 ? '#EF4444' : '#38BDF8' }}>{customRainfall} mm/h</b>
        </label>
        <input
          type="range"
          min="10"
          max="300"
          value={customRainfall}
          onChange={(e) => setCustomRainfall(parseInt(e.target.value, 10))}
          style={{ width: '100%', accentColor: customRainfall > 100 ? '#EF4444' : '#0EA5E9', cursor: 'pointer' }}
        />
      </div>

      {/* Action Button: Run PINN Simulation */}
      <button
        onClick={handleRunScenario}
        disabled={isSimulating}
        style={{
          backgroundColor: '#0EA5E9',
          color: '#FFFFFF',
          border: 'none',
          borderRadius: '8px',
          padding: '10px',
          fontWeight: '700',
          fontSize: '12px',
          cursor: isSimulating ? 'not-allowed' : 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '8px',
          boxShadow: '0 4px 14px rgba(14, 165, 233, 0.35)',
        }}
      >
        {isSimulating ? <Loader2 size={15} className="animate-spin" /> : <PlayCircle size={15} />}
        {isSimulating ? 'Executing PINN Neural Surrogate...' : 'Run 24H PINN Inundation Surge'}
      </button>

      {/* Dynamic Evacuation Routing Trigger */}
      <div
        style={{
          borderTop: '1px solid #1E293B',
          paddingTop: '10px',
          display: 'flex',
          flexDirection: 'column',
          gap: '6px',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '11px', fontWeight: '700', color: '#94A3B8' }}>DYNAMIC EVACUATION ROUTER</span>
          <span style={{ fontSize: '10px', color: selectedOrigin ? '#34D399' : '#64748B' }}>
            {selectedOrigin ? 'Origin Active (Map Pin)' : 'Click map to place origin'}
          </span>
        </div>

        <button
          onClick={onComputeEvacuation}
          disabled={isRouting}
          style={{
            backgroundColor: '#10B981',
            color: '#FFFFFF',
            border: 'none',
            borderRadius: '8px',
            padding: '9px',
            fontWeight: '700',
            fontSize: '12px',
            cursor: isRouting ? 'not-allowed' : 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
          }}
        >
          {isRouting ? <Loader2 size={15} className="animate-spin" /> : <Navigation size={15} />}
          Dispatch Relief Camp Route
        </button>

        {evacuationPlan && (
          <div
            style={{
              backgroundColor: evacuationPlan.success ? 'rgba(6, 78, 59, 0.7)' : 'rgba(127, 29, 29, 0.7)',
              border: `1px solid ${evacuationPlan.success ? '#10B981' : '#EF4444'}`,
              borderRadius: '6px',
              padding: '7px 10px',
              fontSize: '11px',
              lineHeight: '1.35',
            }}
          >
            {evacuationPlan.message}
          </div>
        )}
      </div>
    </div>
  );
}
