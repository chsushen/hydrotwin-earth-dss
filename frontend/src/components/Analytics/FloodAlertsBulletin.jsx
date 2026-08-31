import React from 'react';
import { AlertCircle, ShieldAlert, Crosshair, Sparkles } from 'lucide-react';

export default function FloodAlertsBulletin({
  currentFrame,
  onLocateCell,
  onOpenAnalysis,
  currentRegion = 'wayanad',
}) {
  const isMinxiong = currentRegion === 'minxiong';

  const alerts = isMinxiong
    ? [
        {
          id: 'ALT-TW-01',
          priority: 'CRITICAL',
          color: '#EF4444',
          location: 'Minxiong Railway Station Underpass (Cell #1150)',
          r: 23,
          c: 26,
          msg: 'Water depth exceeds 0.85m wading limit. Inundation surcharge active. Complete traffic closure mandated.',
        },
        {
          id: 'ALT-TW-02',
          priority: 'HIGH_ALERT',
          color: '#F59E0B',
          location: 'Sanxing Creek Drainage Outfall (Cell #1318)',
          r: 26,
          c: 18,
          msg: 'Pump station discharge capacity near threshold. Upstream agricultural terrace overtopping likely in 30 mins.',
        },
        {
          id: 'ALT-TW-03',
          priority: 'ADVISORY',
          color: '#38BDF8',
          location: 'Chiayi Christian Hospital Access Corridor',
          r: 29,
          c: 28,
          msg: 'Minor road surface ponding (0.12m). Emergency ambulance routing shifted to elevated secondary bypass.',
        },
      ]
    : [
        {
          id: 'ALT-WY-01',
          priority: 'CRITICAL',
          color: '#EF4444',
          location: 'Chooralmala River Bridge Bottleneck (Cell #1128)',
          r: 22,
          c: 28,
          msg: 'Water depth exceeds 0.45m over bridge deck with high velocity (4.2 m/s). Route blocked. Evacuation rerouted via Meppadi ridge.',
        },
        {
          id: 'ALT-WY-02',
          priority: 'HIGH_ALERT',
          color: '#F59E0B',
          location: 'Mundakkai Primary Health Centre Approach (Cell #875)',
          r: 17,
          c: 25,
          msg: 'Inundation depth approaching 0.28m. Medical transport dispatched to transfer low-lying patients.',
        },
        {
          id: 'ALT-WY-03',
          priority: 'ADVISORY',
          color: '#38BDF8',
          location: 'Vellarimala Slopes Catchment Zone',
          r: 12,
          c: 18,
          msg: 'Convective rainfall intensity peaked at 180 mm/h. High-velocity hillside runoff expected at downstream channels.',
        },
      ];

  return (
    <div
      style={{
        backgroundColor: '#0F172A',
        border: '1px solid #1E293B',
        borderRadius: '10px',
        padding: '10px',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <ShieldAlert size={14} color="#EF4444" />
          <h4 style={{ margin: 0, fontSize: '11px', fontWeight: '800', color: '#94A3B8', textTransform: 'uppercase' }}>
            Live Flood Alerts & Early Warnings ({alerts.length})
          </h4>
        </div>
        <span style={{ fontSize: '9px', color: '#EF4444', fontWeight: '700' }}>PRIORITY LEVEL 1</span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        {alerts.map((alt) => (
          <div
            key={alt.id}
            style={{
              backgroundColor: '#1E293B',
              border: `1px solid ${alt.color}40`,
              borderLeft: `3px solid ${alt.color}`,
              borderRadius: '6px',
              padding: '6px 10px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '10px',
            }}
          >
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '2px' }}>
                <span
                  style={{
                    fontSize: '8px',
                    fontWeight: '900',
                    padding: '1px 5px',
                    borderRadius: '3px',
                    backgroundColor: `${alt.color}20`,
                    color: alt.color,
                  }}
                >
                  {alt.priority}
                </span>
                <span style={{ fontSize: '11px', fontWeight: '700', color: '#F8FAFC' }}>
                  {alt.location}
                </span>
              </div>
              <p style={{ margin: 0, fontSize: '10px', color: '#CBD5E1', lineHeight: '1.3' }}>
                {alt.msg}
              </p>
            </div>

            <div style={{ display: 'flex', gap: '4px', flexShrink: 0 }}>
              <button
                onClick={() => onLocateCell && onLocateCell(alt.r, alt.c)}
                title="Center on map & inspect cell"
                style={actionBtnStyle}
              >
                <Crosshair size={12} />
                <span>Locate</span>
              </button>
              <button
                onClick={() => onOpenAnalysis && onOpenAnalysis(alt)}
                title="AI Hydrodynamic Root-Cause Analysis"
                style={{
                  ...actionBtnStyle,
                  borderColor: '#0284C7',
                  color: '#38BDF8',
                }}
              >
                <Sparkles size={12} />
                <span>AI Analysis</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const actionBtnStyle = {
  backgroundColor: '#0F172A',
  border: '1px solid #334155',
  borderRadius: '4px',
  color: '#94A3B8',
  padding: '4px 8px',
  fontSize: '10px',
  fontWeight: '700',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  gap: '4px',
  transition: 'all 0.15s ease',
};
