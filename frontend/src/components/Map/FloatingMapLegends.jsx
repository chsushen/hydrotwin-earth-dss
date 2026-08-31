import React, { useState } from 'react';
import { Layers, ChevronDown, ChevronUp } from 'lucide-react';

export default function FloatingMapLegends() {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const depthTiers = [
    { label: '< 0.20m', color: '#BAE6FD' },
    { label: '0.20 - 0.50m', color: '#38BDF8' },
    { label: '0.50 - 1.00m', color: '#0284C7' },
    { label: '1.00 - 2.00m', color: '#1D4ED8' },
    { label: '2.00 - 3.00m', color: '#9333EA' },
    { label: '> 3.00m', color: '#EF4444' },
  ];

  const infraTypes = [
    { name: 'Hospital / PHC', color: '#38BDF8', shape: '●' },
    { name: 'Emergency Command', color: '#818CF8', shape: '●' },
    { name: 'Relief Shelter', color: '#34D399', shape: '●' },
    { name: 'Drainage Pump', color: '#22D3EE', shape: '●' },
    { name: 'Bridge Bottleneck', color: '#EF4444', shape: '■' },
  ];

  return (
    <div
      style={{
        position: 'absolute',
        bottom: '20px',
        left: '20px',
        width: '230px',
        backgroundColor: 'rgba(14, 22, 38, 0.88)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        border: '1px solid rgba(51, 65, 85, 0.45)',
        borderRadius: '12px',
        padding: '8px 12px',
        color: '#F8FAFC',
        zIndex: 40,
        boxShadow: '0 12px 36px -8px rgba(0, 0, 0, 0.6)',
        fontSize: '11px',
      }}
    >
      <div
        onClick={() => setIsCollapsed(!isCollapsed)}
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          cursor: 'pointer',
          fontWeight: '800',
          fontSize: '10px',
          color: '#94A3B8',
          textTransform: 'uppercase',
          letterSpacing: '0.04em',
          borderBottom: isCollapsed ? 'none' : '1px solid rgba(51, 65, 85, 0.4)',
          paddingBottom: isCollapsed ? 0 : '6px',
          marginBottom: isCollapsed ? 0 : '6px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
          <Layers size={13} color="#22D3EE" />
          <span>Bathymetric Depth Legend</span>
        </div>
        {isCollapsed ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
      </div>

      {!isCollapsed && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {/* Smooth Gradient Depth Ramp */}
          <div>
            <div style={{ fontWeight: '700', fontSize: '9px', color: '#64748B', marginBottom: '4px' }}>
              WATER DEPTH ELEVATION (m)
            </div>
            <div
              style={{
                height: '8px',
                borderRadius: '4px',
                background: 'linear-gradient(to right, rgba(6, 182, 212, 0.4), #06B6D4 20%, #2563EB 55%, #DC2626 90%)',
                marginBottom: '4px',
              }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '8px', color: '#94A3B8' }}>
              <span>0.05m</span>
              <span>0.30m</span>
              <span>0.80m</span>
              <span>&gt;1.5m</span>
            </div>
          </div>

          {/* Infrastructure Symbols */}
          <div>
            <div style={{ fontWeight: '700', fontSize: '9px', color: '#64748B', marginBottom: '3px' }}>
              LIFELINE ASSETS
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
              {infraTypes.map((inf) => (
                <div key={inf.name} style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <span style={{ color: inf.color, fontSize: '10px' }}>{inf.shape}</span>
                  <span style={{ fontSize: '9px', color: '#CBD5E1' }}>{inf.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
