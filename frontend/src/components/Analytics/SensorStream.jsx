import React from 'react';
import { Radio, AlertCircle, CheckCircle2, BatteryCharging, TrendingUp, TrendingDown } from 'lucide-react';

export default function SensorStream({ stations = [], isConnected }) {
  return (
    <div
      style={{
        backgroundColor: '#0F172A',
        border: '1px solid #1E293B',
        borderRadius: '12px',
        padding: '14px',
        color: '#F8FAFC',
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Radio size={16} color={isConnected ? '#10B981' : '#EF4444'} />
          <div>
            <h4 style={{ margin: 0, fontSize: '12px', fontWeight: '700', color: '#94A3B8', textTransform: 'uppercase' }}>
              CWC EARLY WARNING HYDROLOGICAL BULLETIN
            </h4>
            <span style={{ fontSize: '10px', color: '#64748B' }}>Real-Time River & Rain Gauges (Wayanad Basin)</span>
          </div>
        </div>
        <span
          style={{
            fontSize: '11px',
            padding: '2px 8px',
            borderRadius: '9999px',
            backgroundColor: isConnected ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
            color: isConnected ? '#34D399' : '#F87171',
            border: `1px solid ${isConnected ? '#10B981' : '#EF4444'}`,
            fontWeight: '600',
          }}
        >
          {isConnected ? 'STREAMING 1.0Hz' : 'DISCONNECTED'}
        </span>
      </div>

      {/* Stations List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '220px', overflowY: 'auto' }}>
        {stations.length === 0 ? (
          <div style={{ fontSize: '12px', color: '#64748B', textAlign: 'center', padding: '12px' }}>
            Listening for telemetry packets...
          </div>
        ) : (
          stations.map((s) => {
            const isCritical = s.status === 'CRITICAL';
            const isWarning = s.status === 'WARNING';
            const badgeColor = isCritical ? '#EF4444' : isWarning ? '#F59E0B' : '#10B981';

            return (
              <div
                key={s.sensor_id}
                style={{
                  backgroundColor: '#1E293B',
                  border: `1px solid ${isCritical ? '#EF4444' : '#334155'}`,
                  borderRadius: '8px',
                  padding: '8px 12px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <div>
                  <div style={{ fontSize: '12px', fontWeight: '700', color: '#F1F5F9' }}>{s.name}</div>
                  <div style={{ fontSize: '11px', color: '#94A3B8', display: 'flex', gap: '8px', marginTop: '2px' }}>
                    <span>
                      Water Level: <b>{s.water_level_m}m</b> / {s.flood_stage_m}m
                    </span>
                    <span>Q: {s.discharge_m3s} m³/s</span>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  {/* Trend Indicator */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      fontSize: '11px',
                      color: s.rate_of_change_cm_min > 0 ? '#F87171' : '#34D399',
                    }}
                  >
                    {s.rate_of_change_cm_min > 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                    {Math.abs(s.rate_of_change_cm_min)} cm/m
                  </div>

                  {/* Status Pill */}
                  <span
                    style={{
                      fontSize: '10px',
                      fontWeight: '700',
                      padding: '2px 6px',
                      borderRadius: '4px',
                      backgroundColor: `${badgeColor}25`,
                      color: badgeColor,
                      border: `1px solid ${badgeColor}`,
                    }}
                  >
                    {s.status}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
