import React from 'react';
import {
  Grid,
  CloudRain,
  Waves,
  Building,
  AlertTriangle,
  BarChart2,
  Settings,
  Layers,
} from 'lucide-react';

export default function GisLayersSidebar({
  activeLayers = {
    cells: true,
    rainfall: true,
    depth: true,
    infrastructure: true,
    alerts: true,
    analytics: true,
  },
  onToggleLayer,
  onOpenSettings,
}) {
  const navItems = [
    { id: 'cells', label: 'Cells', icon: Grid, desc: 'Computational 50x50 Mesh' },
    { id: 'rainfall', label: 'Rainfall', icon: CloudRain, desc: 'Precipitation Intensity' },
    { id: 'depth', label: 'Depth', icon: Waves, desc: 'Water Depth Inundation' },
    { id: 'infrastructure', label: 'Facilities', icon: Building, desc: 'Critical Infrastructure' },
    { id: 'alerts', label: 'Alerts', icon: AlertTriangle, desc: 'High-Risk Priority Zones' },
    { id: 'analytics', label: 'Analytics', icon: BarChart2, desc: 'Bottom 8-Chart Matrix' },
  ];

  return (
    <aside
      style={{
        width: '58px',
        backgroundColor: '#0B1329',
        borderRight: '1px solid #1E293B',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: '12px 0',
        gap: '12px',
        zIndex: 20,
      }}
    >
      <div
        style={{
          width: '36px',
          height: '36px',
          borderRadius: '8px',
          backgroundColor: '#1E293B',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#38BDF8',
          marginBottom: '8px',
        }}
        title="GIS Layer Switcher"
      >
        <Layers size={18} />
      </div>

      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = activeLayers[item.id];
        return (
          <button
            key={item.id}
            onClick={() => onToggleLayer(item.id)}
            title={`${item.label}: ${item.desc} (${isActive ? 'ON' : 'OFF'})`}
            style={{
              width: '42px',
              height: '42px',
              borderRadius: '10px',
              backgroundColor: isActive ? 'rgba(14, 165, 233, 0.15)' : 'transparent',
              border: isActive ? '1px solid #0284C7' : '1px solid transparent',
              color: isActive ? '#38BDF8' : '#64748B',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
              position: 'relative',
            }}
          >
            <Icon size={18} />
            <span style={{ fontSize: '8px', fontWeight: '700', marginTop: '2px' }}>
              {item.label}
            </span>
            {isActive && (
              <span
                style={{
                  position: 'absolute',
                  top: '4px',
                  right: '4px',
                  width: '5px',
                  height: '5px',
                  borderRadius: '50%',
                  backgroundColor: '#38BDF8',
                }}
              />
            )}
          </button>
        );
      })}

      <div style={{ flex: 1 }} />

      <button
        onClick={onOpenSettings}
        title="Digital Twin System Settings"
        style={{
          width: '42px',
          height: '42px',
          borderRadius: '10px',
          backgroundColor: 'transparent',
          border: '1px solid #334155',
          color: '#94A3B8',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          transition: 'all 0.15s ease',
        }}
      >
        <Settings size={18} />
      </button>
    </aside>
  );
}
