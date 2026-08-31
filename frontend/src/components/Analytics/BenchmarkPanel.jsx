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
import { Zap, Target, Gauge, Cpu, CheckCircle } from 'lucide-react';

export default function BenchmarkPanel({ benchmarkData }) {
  if (!benchmarkData || !benchmarkData.metrics) {
    return (
      <div style={panelContainerStyle}>
        <div style={{ color: '#64748B', fontSize: '12px' }}>Loading HEC-RAS ground-truth benchmarks...</div>
      </div>
    );
  }

  const { metrics, hydrograph_comparison = [] } = benchmarkData;

  return (
    <div style={panelContainerStyle}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Cpu size={16} color="#818CF8" />
          <h4 style={{ margin: 0, fontSize: '13px', fontWeight: '700', color: '#94A3B8', textTransform: 'uppercase' }}>
            PINN vs. HEC-RAS 2D Benchmark
          </h4>
        </div>

        <span
          style={{
            fontSize: '11px',
            fontWeight: '800',
            backgroundColor: 'rgba(99, 102, 241, 0.2)',
            color: '#818CF8',
            border: '1px solid #6366F1',
            borderRadius: '9999px',
            padding: '2px 8px',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
          }}
        >
          <Zap size={12} /> {metrics.speedup_factor}x Speedup
        </span>
      </div>

      {/* Accuracy & Speed KPI Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '6px', marginBottom: '12px' }}>
        <div style={kpiBoxStyle}>
          <span style={{ fontSize: '10px', color: '#94A3B8' }}>Depth RMSE</span>
          <span style={{ fontSize: '14px', fontWeight: '800', color: '#34D399' }}>
            {metrics.rmse_meters} <span style={{ fontSize: '10px' }}>m</span>
          </span>
        </div>

        <div style={kpiBoxStyle}>
          <span style={{ fontSize: '10px', color: '#94A3B8' }}>Mean Abs Error</span>
          <span style={{ fontSize: '14px', fontWeight: '800', color: '#38BDF8' }}>
            {metrics.mae_meters} <span style={{ fontSize: '10px' }}>m</span>
          </span>
        </div>

        <div style={kpiBoxStyle}>
          <span style={{ fontSize: '10px', color: '#94A3B8' }}>Pearson R²</span>
          <span style={{ fontSize: '14px', fontWeight: '800', color: '#FCD34D' }}>
            {metrics.r_squared}
          </span>
        </div>

        <div style={kpiBoxStyle}>
          <span style={{ fontSize: '10px', color: '#94A3B8' }}>PINN Latency</span>
          <span style={{ fontSize: '14px', fontWeight: '800', color: '#A78BFA' }}>
            {metrics.pinn_latency_ms} <span style={{ fontSize: '10px' }}>ms</span>
          </span>
        </div>
      </div>

      {/* Side-by-Side Hydrograph Comparison (24H Wave Profile) */}
      <div style={{ marginBottom: '8px' }}>
        <div style={{ fontSize: '10px', color: '#94A3B8', fontWeight: '600', marginBottom: '4px' }}>
          SURROGATE PINN vs HEC-RAS NUMERICAL 2D HYDROGRAPH (CHALIYAR BASIN)
        </div>
        <div style={{ height: '110px', width: '100%' }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={hydrograph_comparison} margin={{ top: 5, right: 10, left: -25, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="hour" stroke="#64748B" fontSize={9} />
              <YAxis stroke="#64748B" fontSize={9} unit="m" />
              <Tooltip
                contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '6px', fontSize: '11px' }}
              />
              <Legend wrapperStyle={{ fontSize: '10px', paddingTop: '4px' }} />
              <Line
                type="monotone"
                name="HEC-RAS 2D (Ground Truth)"
                dataKey="hec_ras_depth_m"
                stroke="#F59E0B"
                strokeWidth={2}
                dot={false}
              />
              <Line
                type="monotone"
                name="PINN Neural Surrogate"
                dataKey="pinn_depth_m"
                stroke="#38BDF8"
                strokeWidth={2}
                strokeDasharray="4 4"
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Execution Speed comparison footer */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          fontSize: '11px',
          color: '#94A3B8',
          borderTop: '1px solid #1E293B',
          paddingTop: '6px',
        }}
      >
        <span>HEC-RAS 2D: ~22.5s</span>
        <span style={{ color: '#10B981', fontWeight: '700' }}>PINN: {metrics.pinn_latency_ms}ms (Sub-80ms Real-Time)</span>
      </div>
    </div>
  );
}

const panelContainerStyle = {
  backgroundColor: '#0F172A',
  border: '1px solid #1E293B',
  borderRadius: '12px',
  padding: '12px 14px',
  color: '#F8FAFC',
};

const kpiBoxStyle = {
  backgroundColor: '#1E293B',
  border: '1px solid #334155',
  borderRadius: '6px',
  padding: '6px 8px',
  display: 'flex',
  flexDirection: 'column',
  gap: '2px',
};
