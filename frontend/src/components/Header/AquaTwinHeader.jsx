import React from 'react';
import { Waves, Server, Cpu, Database, Radio, Globe, ChevronDown } from 'lucide-react';

export default function AquaTwinHeader({
  currentRegion = 'wayanad',
  onChangeRegion,
  onOpenGlobalBenchmark,
}) {
  return (
    <header
      style={{
        height: '52px',
        backgroundColor: '#090D16',
        borderBottom: '1px solid #1E293B',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '0 18px',
        flexShrink: 0,
        zIndex: 100,
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.4)',
      }}
    >
      {/* Brand & Title */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <div
          style={{
            width: '32px',
            height: '32px',
            borderRadius: '8px',
            background: 'linear-gradient(135deg, #0284C7, #0EA5E9, #38BDF8)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            boxShadow: '0 0 12px rgba(14, 165, 233, 0.4)',
          }}
        >
          <Waves size={18} />
        </div>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <h1 style={{ margin: 0, fontSize: '15px', fontWeight: '900', letterSpacing: '-0.02em', color: '#F8FAFC' }}>
              AquaTwin <span style={{ color: '#06B6D4' }}>AI</span>
            </h1>
            <span
              style={{
                fontSize: '9px',
                fontWeight: '800',
                padding: '2px 6px',
                borderRadius: '4px',
                backgroundColor: 'rgba(6, 182, 212, 0.12)',
                color: '#06B6D4',
                border: '1px solid rgba(6, 182, 212, 0.35)',
                letterSpacing: '0.04em',
              }}
            >
              PHYSICS-INFORMED DIGITAL TWIN
            </span>
          </div>
          <div style={{ fontSize: '10px', color: '#64748B', fontWeight: '500' }}>
            Real-Time Hydrodynamic Hazard Intelligence & Evacuation Operations
          </div>
        </div>
      </div>

      {/* Center/Right Subsystem Status Badges & Controls */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        {/* DB: Online */}
        <div style={badgeStyle}>
          <span style={greenDotStyle} />
          <Database size={11} color="#94A3B8" />
          <span>DB: <strong style={{ color: '#10B981' }}>Online</strong></span>
        </div>

        {/* API: Online */}
        <div style={badgeStyle}>
          <span style={greenDotStyle} />
          <Server size={11} color="#94A3B8" />
          <span>API: <strong style={{ color: '#10B981' }}>Online</strong></span>
        </div>

        {/* PINN: <45ms */}
        <div style={badgeStyle}>
          <span style={greenDotStyle} />
          <Cpu size={11} color="#94A3B8" />
          <span>PINN: <strong style={{ color: '#06B6D4' }}>&lt;45ms</strong></span>
        </div>

        {/* LIVE MONITORING Pulsing Badge */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            backgroundColor: 'rgba(16, 185, 129, 0.12)',
            border: '1px solid rgba(16, 185, 129, 0.35)',
            borderRadius: '9999px',
            padding: '3px 10px',
            color: '#34D399',
            fontSize: '10px',
            fontWeight: '800',
            letterSpacing: '0.04em',
          }}
        >
          <span
            style={{
              width: '6px',
              height: '6px',
              borderRadius: '50%',
              backgroundColor: '#10B981',
              boxShadow: '0 0 8px #10B981',
            }}
          />
          <Radio size={11} color="#10B981" />
          <span>LIVE MONITORING</span>
        </div>

        {/* Global Benchmark Modal Launcher */}
        <button
          onClick={onOpenGlobalBenchmark}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '5px',
            backgroundColor: '#111827',
            border: '1px solid #0284C7',
            borderRadius: '6px',
            padding: '5px 10px',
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

        {/* Region Selector Dropdown */}
        <div style={{ position: 'relative' }}>
          <select
            value={currentRegion}
            onChange={(e) => onChangeRegion(e.target.value)}
            style={{
              backgroundColor: '#111827',
              border: '1px solid #06B6D4',
              borderRadius: '8px',
              color: '#F8FAFC',
              fontSize: '11px',
              fontWeight: '700',
              padding: '6px 28px 6px 12px',
              cursor: 'pointer',
              appearance: 'none',
              outline: 'none',
            }}
          >
            <option value="wayanad">Wayanad, Kerala (India)</option>
            <option value="minxiong">Minxiong, Taiwan</option>
            <option value="global">Global Multi-Dataset Benchmark</option>
          </select>
          <div
            style={{
              position: 'absolute',
              right: '9px',
              top: '50%',
              transform: 'translateY(-50%)',
              pointerEvents: 'none',
              color: '#06B6D4',
            }}
          >
            <ChevronDown size={14} />
          </div>
        </div>
      </div>
    </header>
  );
}

const badgeStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '6px',
  fontSize: '11px',
  backgroundColor: '#111827',
  border: '1px solid #1E293B',
  borderRadius: '9999px',
  padding: '4px 10px',
  color: '#CBD5E1',
  fontFamily: "'JetBrains Mono', monospace",
};

const greenDotStyle = {
  width: '6px',
  height: '6px',
  borderRadius: '50%',
  backgroundColor: '#10B981',
  boxShadow: '0 0 6px rgba(16, 185, 129, 0.6)',
};
