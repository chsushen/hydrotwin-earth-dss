import React, { useState } from 'react';
import {
  Grid,
  CloudRain,
  Waves,
  Building,
  Navigation,
  Compass,
  ChevronLeft,
  ChevronRight,
  Layers,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';

export default function FloatingLeftControlHud({
  activeLayers = {
    cells: true,
    rainfall: true,
    depth: true,
    infrastructure: true,
    routes: true,
  },
  onToggleLayer,
  onComputeEvacuation,
  isRouting,
  selectedOrigin,
  evacuationPlan,
}) {
  const [isMinimized, setIsMinimized] = useState(false);

  const layerItems = [
    { id: 'cells', label: 'Computational Grid', icon: Grid, color: '#38BDF8', emoji: '🧊' },
    { id: 'rainfall', label: 'Rainfall Heatmap', icon: CloudRain, color: '#60A5FA', emoji: '🌧️' },
    { id: 'depth', label: 'Inundation Depth', icon: Waves, color: '#0284C7', emoji: '🌊' },
    { id: 'infrastructure', label: 'Critical Facilities', icon: Building, color: '#FBBF24', emoji: '🏥' },
    { id: 'routes', label: 'Evacuation Routes', icon: Navigation, color: '#10B981', emoji: '🚨' },
  ];

  if (isMinimized) {
    return (
      <button
        onClick={() => setIsMinimized(false)}
        style={{
          position: 'absolute',
          top: '112px',
          left: '16px',
          backgroundColor: 'rgba(15, 23, 42, 0.85)',
          backdropFilter: 'blur(12px)',
          border: '1px solid rgba(51, 65, 85, 0.8)',
          borderRadius: '8px',
          padding: '8px 12px',
          color: '#38BDF8',
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          cursor: 'pointer',
          boxShadow: '0 8px 24px rgba(0, 0, 0, 0.4)',
          zIndex: 40,
          fontSize: '11px',
          fontWeight: '700',
        }}
      >
        <Layers size={14} />
        <span>GIS Layers</span>
        <ChevronRight size={13} />
      </button>
    );
  }

  return (
    <div
      style={{
        position: 'absolute',
        top: '112px',
        left: '16px',
        width: '230px',
        backgroundColor: 'rgba(15, 23, 42, 0.85)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        border: '1px solid rgba(51, 65, 85, 0.8)',
        borderRadius: '12px',
        padding: '12px',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.45)',
        color: '#F8FAFC',
        zIndex: 40,
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
      }}
    >
      {/* HUD Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #1E293B', paddingBottom: '6px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Layers size={14} color="#38BDF8" />
          <span style={{ fontSize: '11px', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.04em', color: '#94A3B8' }}>
            GIS Layer HUD
          </span>
        </div>
        <button
          onClick={() => setIsMinimized(true)}
          title="Minimize HUD"
          style={{
            background: 'none',
            border: 'none',
            color: '#64748B',
            cursor: 'pointer',
            padding: '2px',
          }}
        >
          <ChevronLeft size={14} />
        </button>
      </div>

      {/* GIS Layer Toggles */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
        {layerItems.map((item) => {
          const isChecked = activeLayers[item.id] !== false;
          return (
            <button
              key={item.id}
              onClick={() => onToggleLayer(item.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '6px 8px',
                backgroundColor: isChecked ? 'rgba(30, 41, 59, 0.7)' : 'rgba(15, 23, 42, 0.4)',
                border: isChecked ? `1px solid ${item.color}50` : '1px solid #1E293B',
                borderRadius: '6px',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
                color: isChecked ? '#F8FAFC' : '#64748B',
                textAlign: 'left',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                <span style={{ fontSize: '13px' }}>{item.emoji}</span>
                <span style={{ fontSize: '11px', fontWeight: '600' }}>{item.label}</span>
              </div>
              <span
                style={{
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  backgroundColor: isChecked ? item.color : '#334155',
                  boxShadow: isChecked ? `0 0 6px ${item.color}` : 'none',
                }}
              />
            </button>
          );
        })}
      </div>

      {/* Evacuation Route Trigger */}
      <div style={{ borderTop: '1px solid #1E293B', paddingTop: '8px' }}>
        <button
          onClick={onComputeEvacuation}
          disabled={isRouting}
          style={{
            width: '100%',
            backgroundColor: '#059669',
            border: 'none',
            borderRadius: '6px',
            color: 'white',
            padding: '6px 8px',
            fontSize: '11px',
            fontWeight: '700',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '5px',
            boxShadow: '0 0 10px rgba(5, 150, 105, 0.3)',
          }}
        >
          <Compass size={13} />
          <span>{isRouting ? 'Solving Safe Path...' : 'Solve Dynamic Evacuation'}</span>
        </button>

        {evacuationPlan && (
          <div
            style={{
              marginTop: '6px',
              padding: '5px 7px',
              borderRadius: '4px',
              backgroundColor: evacuationPlan.is_safe ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
              border: `1px solid ${evacuationPlan.is_safe ? '#10B981' : '#EF4444'}40`,
              fontSize: '10px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: evacuationPlan.is_safe ? '#34D399' : '#F87171', fontWeight: '800' }}>
              {evacuationPlan.is_safe ? <CheckCircle2 size={11} /> : <AlertTriangle size={11} />}
              <span>{evacuationPlan.is_safe ? 'Safe Clear Path' : 'Flooded Bridge Bypass'}</span>
            </div>
            <div style={{ color: '#94A3B8', marginTop: '2px' }}>
              Dist: <b>{evacuationPlan.total_distance_km} km</b> • Encounter: <b>{evacuationPlan.max_inundation_encountered_m}m</b>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
