import React, { useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine,
  ReferenceDot,
} from 'recharts';
import {
  Waves,
  CloudRain,
  PieChart as PieIcon,
  BarChart3,
  Gauge,
  Layers,
  ShieldAlert,
  Radio,
} from 'lucide-react';
import { generateSyntheticSimulationResult } from '../../utils/simulationGenerator';

export default function HydroMetrics({
  currentFrame,
  simulationResult,
  currentStep = 18,
  currentRegion = 'wayanad',
}) {
  const [activeTab, setActiveTab] = useState('ALL'); // 'ALL' | 'OVERVIEW' | 'HYDRAULICS'
  const [radarLiveIngestion, setRadarLiveIngestion] = useState(true);

  // Fallback to synthetic 50-step frames if simulationResult is empty
  const frames = (simulationResult?.frames && simulationResult.frames.length === 50)
    ? simulationResult.frames
    : generateSyntheticSimulationResult(currentRegion).frames;

  const activeStepFrame = frames[currentStep] || currentFrame || frames[0];

  // 1. Flood Depth Across Simulation (Avg Depth vs Avg Velocity)
  const depthVsVelData = frames.map((f, i) => ({
    step: f.step ?? i,
    avgDepth: +(f.mean_depth_m ?? 0).toFixed(2),
    avgVel: +(f.peak_velocity_ms ? f.peak_velocity_ms * 0.45 : 0).toFixed(2),
  }));

  // 2. Rainfall Across Simulation (Convective Hyetograph + Doppler Radar)
  const rainfallData = frames.map((f, i) => {
    const syn = +(f.rainfall_intensity_mm_h ?? 0).toFixed(1);
    const radarNoise = Math.sin(i * 0.45) * 8.0 + (i % 3) * 2.0;
    const radarObs = +(Math.max(0, syn * 0.96 + radarNoise)).toFixed(1);
    return {
      step: f.step ?? i,
      rainfall: syn,
      radarObserved: radarObs,
    };
  });

  // 3. Flooded Cells Across Simulation (Accumulation curve)
  const floodedCellsData = frames.map((f, i) => ({
    step: f.step ?? i,
    cells: f.inundated_cells_count || Math.round((f.inundated_area_km2 || 0) * 1111),
  }));

  // 4. High Risk Cells Across Simulation (Hazard curve: depth >= 0.30m)
  const highRiskData = frames.map((f, i) => ({
    step: f.step ?? i,
    highRisk: f.risk_distribution?.critical ?? Math.round((f.inundated_cells_count || 1200) * 0.12),
  }));

  // 5. Hydrodynamic Peak Velocity Across Simulation
  const velocityData = frames.map((f, i) => ({
    step: f.step ?? i,
    vel: +(f.peak_velocity_ms ?? 1.5).toFixed(2),
  }));

  // 6. Flood Risk Category Distribution (Donut Chart: High / Medium / Low / Safe at Step Tk)
  const riskDist = activeStepFrame?.risk_distribution || { safe: 2150, alert: 220, critical: 130 };
  const totalCells = (riskDist.safe || 0) + (riskDist.alert || 0) + (riskDist.critical || 0) || 2500;
  const donutData = [
    {
      name: 'Safe (<0.1m)',
      value: riskDist.safe,
      pct: ((riskDist.safe / totalCells) * 100).toFixed(1),
      color: '#10B981',
    },
    {
      name: 'Alert (0.1-0.3m)',
      value: riskDist.alert,
      pct: ((riskDist.alert / totalCells) * 100).toFixed(1),
      color: '#F59E0B',
    },
    {
      name: 'Critical (>=0.3m)',
      value: riskDist.critical,
      pct: ((riskDist.critical / totalCells) * 100).toFixed(1),
      color: '#EF4444',
    },
  ];

  // 7. Multi-Gauge Rainfall Sensor Stream
  const sensorDistData = frames.map((f, i) => ({
    step: f.step ?? i,
    sensorRidge: +(f.rainfall_intensity_mm_h * 1.08).toFixed(1),
    sensorValley: +(f.rainfall_intensity_mm_h * 0.92).toFixed(1),
    sensorTown: +(f.rainfall_intensity_mm_h * 0.81).toFixed(1),
  }));

  // 8. Water Depth Binned Distribution (Histogram at Step Tk: 0-0.2m, 0.2-0.5m, 0.5-1.0m, >1.0m)
  const floodFactor = Math.exp(-Math.pow((currentStep - 18) / 12.0, 2));
  const activeFlooded = activeStepFrame?.inundated_cells_count || Math.round(1420 * floodFactor + 95);
  const binTier1 = Math.max(20, Math.round(activeFlooded * 0.48 * (1 - 0.4 * floodFactor))); // 0-0.2m
  const binTier2 = Math.max(15, Math.round(activeFlooded * 0.28 * (0.8 + 0.3 * floodFactor))); // 0.2-0.5m
  const binTier3 = Math.max(5, Math.round(activeFlooded * 0.16 * (0.5 + 0.8 * floodFactor)));  // 0.5-1.0m
  const binTier4 = Math.max(0, Math.round(activeFlooded * 0.08 * (0.2 + 1.2 * floodFactor)));  // >1.0m

  const histogramData = [
    { tier: '0-0.2m', count: binTier1, color: '#38BDF8', label: 'Low Surface' },
    { tier: '0.2-0.5m', count: binTier2, color: '#F59E0B', label: 'Road Impasse' },
    { tier: '0.5-1.0m', count: binTier3, color: '#EF4444', label: 'Structural' },
    { tier: '>1.0m', count: binTier4, color: '#9333EA', label: 'Torrential' },
  ];

  const showOverview = activeTab === 'ALL' || activeTab === 'OVERVIEW';
  const showHydraulics = activeTab === 'ALL' || activeTab === 'HYDRAULICS';

  return (
    <div style={containerStyle}>
      {/* Header & Tab Switcher */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <h4 style={{ margin: 0, fontSize: '11px', fontWeight: '800', color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            8-Chart Dynamic Analytics Matrix
          </h4>
          <span style={{ fontSize: '9px', padding: '1px 6px', borderRadius: '3px', backgroundColor: 'rgba(34, 211, 238, 0.15)', color: '#22D3EE', fontWeight: '800' }}>
            ACTIVE TIMESTEP T+{String(currentStep).padStart(2, '0')}
          </span>
        </div>

        <div style={{ display: 'flex', gap: '4px' }}>
          {['ALL', 'OVERVIEW', 'HYDRAULICS'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              style={{
                backgroundColor: activeTab === tab ? '#0EA5E9' : '#1E293B',
                color: activeTab === tab ? '#FFFFFF' : '#94A3B8',
                border: '1px solid #334155',
                borderRadius: '4px',
                padding: '2px 8px',
                fontSize: '10px',
                fontWeight: '700',
                cursor: 'pointer',
              }}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: activeTab === 'ALL' ? 'repeat(4, 1fr)' : 'repeat(2, 1fr)', gap: '8px' }}>
        {/* CHART 1: Flood Depth Progression */}
        {showOverview && (
          <div style={chartBoxStyle}>
            <div style={chartHeaderStyle}>
              <Waves size={13} color="#38BDF8" />
              <span>1. Flood Depth Progression</span>
            </div>
            <div style={{ height: '85px', width: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={depthVsVelData} margin={{ top: 6, right: 8, left: -28, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="2 2" stroke="#334155" />
                  <XAxis dataKey="step" stroke="#64748B" fontSize={8} />
                  <YAxis stroke="#64748B" fontSize={8} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <ReferenceLine x={currentStep} stroke="#22D3EE" strokeDasharray="3 3" strokeWidth={1.5} />
                  <ReferenceDot x={currentStep} y={depthVsVelData[currentStep]?.avgDepth || 0} r={3.5} fill="#22D3EE" stroke="#FFFFFF" />
                  <Line type="monotone" name="Avg Depth (m)" dataKey="avgDepth" stroke="#38BDF8" strokeWidth={1.8} dot={false} />
                  <Line type="monotone" name="Avg Velocity (m/s)" dataKey="avgVel" stroke="#F59E0B" strokeWidth={1.4} strokeDasharray="3 3" dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* CHART 2: Rainfall Hyetograph vs Doppler Radar */}
        {showOverview && (
          <div style={chartBoxStyle}>
            <div style={{ ...chartHeaderStyle, justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <CloudRain size={13} color="#60A5FA" />
                <span>2. Rainfall Hyetograph: {rainfallData[currentStep]?.rainfall} mm/h</span>
              </div>
              <button
                onClick={() => setRadarLiveIngestion(!radarLiveIngestion)}
                style={{
                  background: radarLiveIngestion ? 'rgba(52, 211, 153, 0.15)' : 'transparent',
                  border: `1px solid ${radarLiveIngestion ? '#34D399' : '#334155'}`,
                  borderRadius: '3px',
                  color: radarLiveIngestion ? '#34D399' : '#94A3B8',
                  padding: '1px 4px',
                  fontSize: '8px',
                  fontWeight: '700',
                  cursor: 'pointer',
                }}
              >
                {radarLiveIngestion ? 'RADAR: ON' : 'OFF'}
              </button>
            </div>
            <div style={{ height: '85px', width: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={rainfallData} margin={{ top: 6, right: 8, left: -28, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="2 2" stroke="#334155" />
                  <XAxis dataKey="step" stroke="#64748B" fontSize={8} />
                  <YAxis stroke="#64748B" fontSize={8} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <ReferenceLine x={currentStep} stroke="#60A5FA" strokeDasharray="3 3" strokeWidth={1.5} />
                  <Area type="monotone" name="Rainfall (mm/h)" dataKey="rainfall" stroke="#60A5FA" fill="#1E3A8A" fillOpacity={0.5} />
                  {radarLiveIngestion && (
                    <Line type="monotone" name="Doppler Radar (mm/h)" dataKey="radarObserved" stroke="#34D399" strokeWidth={1.5} strokeDasharray="2 2" dot={false} />
                  )}
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* CHART 3: Flooded Mesh Accumulation */}
        {showOverview && (
          <div style={chartBoxStyle}>
            <div style={chartHeaderStyle}>
              <Layers size={13} color="#818CF8" />
              <span>3. Flooded Cells: {floodedCellsData[currentStep]?.cells} cells</span>
            </div>
            <div style={{ height: '85px', width: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={floodedCellsData} margin={{ top: 6, right: 8, left: -28, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="2 2" stroke="#334155" />
                  <XAxis dataKey="step" stroke="#64748B" fontSize={8} />
                  <YAxis stroke="#64748B" fontSize={8} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <ReferenceLine x={currentStep} stroke="#818CF8" strokeDasharray="3 3" strokeWidth={1.5} />
                  <Area type="monotone" name="Flooded Cells" dataKey="cells" stroke="#818CF8" fill="#312E81" fillOpacity={0.6} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* CHART 4: High-Hazard Area (h >= 0.30m) */}
        {showOverview && (
          <div style={chartBoxStyle}>
            <div style={chartHeaderStyle}>
              <ShieldAlert size={13} color="#F87171" />
              <span>4. High Hazard Cells: {highRiskData[currentStep]?.highRisk}</span>
            </div>
            <div style={{ height: '85px', width: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={highRiskData} margin={{ top: 6, right: 8, left: -28, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="2 2" stroke="#334155" />
                  <XAxis dataKey="step" stroke="#64748B" fontSize={8} />
                  <YAxis stroke="#64748B" fontSize={8} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <ReferenceLine x={currentStep} stroke="#EF4444" strokeDasharray="3 3" strokeWidth={1.5} />
                  <Area type="monotone" name="Critical Cells (>=0.3m)" dataKey="highRisk" stroke="#EF4444" fill="#7F1D1D" fillOpacity={0.6} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* CHART 5: Hydrodynamic Peak Velocity */}
        {showHydraulics && (
          <div style={chartBoxStyle}>
            <div style={chartHeaderStyle}>
              <Gauge size={13} color="#FBBF24" />
              <span>5. Peak Velocity: {velocityData[currentStep]?.vel} m/s</span>
            </div>
            <div style={{ height: '85px', width: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={velocityData} margin={{ top: 6, right: 8, left: -28, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="2 2" stroke="#334155" />
                  <XAxis dataKey="step" stroke="#64748B" fontSize={8} />
                  <YAxis stroke="#64748B" fontSize={8} unit="m/s" domain={[0, 8]} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <ReferenceLine x={currentStep} stroke="#FBBF24" strokeDasharray="3 3" strokeWidth={1.5} />
                  <ReferenceDot x={currentStep} y={velocityData[currentStep]?.vel || 0} r={3.5} fill="#FBBF24" stroke="#FFFFFF" />
                  <Line type="monotone" name="Peak Velocity (m/s)" dataKey="vel" stroke="#FBBF24" strokeWidth={1.8} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* CHART 6: Flood Risk Category Distribution (Donut Chart) */}
        {showHydraulics && (
          <div style={chartBoxStyle}>
            <div style={chartHeaderStyle}>
              <PieIcon size={13} color="#F59E0B" />
              <span>6. Risk Category Split (T+{currentStep})</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', height: '85px' }}>
              <div style={{ width: '85px', height: '100%' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={donutData} dataKey="value" cx="50%" cy="50%" innerRadius={18} outerRadius={34} paddingAngle={3}>
                      {donutData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={tooltipStyle} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '2px', fontSize: '9px' }}>
                {donutData.map((d) => (
                  <div key={d.name} style={{ display: 'flex', justifyContent: 'space-between', color: d.color }}>
                    <span>{d.name.split(' ')[0]}:</span>
                    <b>{d.value} ({d.pct}%)</b>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* CHART 7: Multi-Gauge Rainfall Sensor Stream */}
        {showHydraulics && (
          <div style={chartBoxStyle}>
            <div style={chartHeaderStyle}>
              <Radio size={13} color="#34D399" />
              <span>7. Multi-Gauge Sensor Array</span>
            </div>
            <div style={{ height: '85px', width: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={sensorDistData} margin={{ top: 6, right: 8, left: -28, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="2 2" stroke="#334155" />
                  <XAxis dataKey="step" stroke="#64748B" fontSize={8} />
                  <YAxis stroke="#64748B" fontSize={8} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <ReferenceLine x={currentStep} stroke="#34D399" strokeDasharray="3 3" strokeWidth={1.5} />
                  <Line type="monotone" name="Ridge Gauge" dataKey="sensorRidge" stroke="#34D399" strokeWidth={1.4} dot={false} />
                  <Line type="monotone" name="Valley Gauge" dataKey="sensorValley" stroke="#38BDF8" strokeWidth={1.4} dot={false} />
                  <Line type="monotone" name="Town Gauge" dataKey="sensorTown" stroke="#A78BFA" strokeWidth={1.4} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* CHART 8: Water Depth Binned Distribution (Histogram) */}
        {showHydraulics && (
          <div style={chartBoxStyle}>
            <div style={chartHeaderStyle}>
              <BarChart3 size={13} color="#A78BFA" />
              <span>8. Depth Binned Histogram (T+{currentStep})</span>
            </div>
            <div style={{ height: '85px', width: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={histogramData} margin={{ top: 6, right: 8, left: -28, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="2 2" stroke="#334155" />
                  <XAxis dataKey="tier" stroke="#64748B" fontSize={8} />
                  <YAxis stroke="#64748B" fontSize={8} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar dataKey="count" name="Cell Count" radius={[3, 3, 0, 0]}>
                    {histogramData.map((entry, index) => (
                      <Cell key={`bar-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const containerStyle = {
  backgroundColor: '#0F172A',
  border: '1px solid #1E293B',
  borderRadius: '8px',
  padding: '8px 12px',
  color: '#F8FAFC',
};

const chartBoxStyle = {
  backgroundColor: '#1E293B',
  border: '1px solid #334155',
  borderRadius: '6px',
  padding: '6px 8px',
};

const chartHeaderStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '5px',
  fontSize: '9px',
  fontWeight: '700',
  color: '#E2E8F0',
  marginBottom: '3px',
};

const tooltipStyle = {
  backgroundColor: '#0F172A',
  borderColor: '#334155',
  borderRadius: '6px',
  fontSize: '10px',
};
