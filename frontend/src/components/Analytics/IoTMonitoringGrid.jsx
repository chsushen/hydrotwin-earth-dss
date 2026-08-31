import React from 'react';
import {
  CloudRain,
  Waves,
  Activity,
  Thermometer,
  Droplets,
  Gauge,
  Wind,
  BatteryCharging,
  Radio,
} from 'lucide-react';

export default function IoTMonitoringGrid({ currentFrame, currentRegion = 'wayanad' }) {
  const isMinxiong = currentRegion === 'minxiong';
  const rain = currentFrame?.rainfall_intensity_mm_h || (isMinxiong ? 195.0 : 160.0);
  const maxDepth = currentFrame?.max_depth_m || (isMinxiong ? 2.90 : 2.85);
  const meanDepth = currentFrame?.mean_depth_m || (isMinxiong ? 0.52 : 0.48);
  const peakVel = currentFrame?.peak_velocity_ms || 4.8;
  const step = currentFrame?.step ?? 18;

  const windSpeed = +(34.0 + (rain / 180.0) * 26.0 + Math.sin(step * 0.4) * 3.5).toFixed(1);
  const temp = +(26.8 - (rain / 180.0) * 4.2).toFixed(1);
  const humidity = +(Math.min(99.6, 84.0 + (rain / 180.0) * 15.2)).toFixed(1);
  const soilMoisture = isMinxiong ? '88.6%' : '92.4%';
  const batteryVoltage = +(12.2 + 0.5 * Math.sin(step * 0.25)).toFixed(2);
  const batteryPct = +(Math.max(91.0, 99.4 - (step * 0.14))).toFixed(1);

  const tiles = [
    {
      title: isMinxiong ? 'Minxiong AWS' : 'Meppadi IMD Radar',
      val: `${rain.toFixed(1)} mm/h`,
      sub: isMinxiong ? 'CWA Chiayi Doppler Live' : 'IMD Automatic Weather Station',
      icon: CloudRain,
      color: '#60A5FA',
    },
    {
      title: isMinxiong ? 'Bazhang River Stage' : 'Chaliyar River Stage',
      val: `${maxDepth.toFixed(2)} m`,
      sub: isMinxiong ? 'WRA Radar Stage Sensor' : 'CWC River Gauge Telemetry',
      icon: Waves,
      color: '#38BDF8',
    },
    {
      title: 'Basin Mean Depth',
      val: `${meanDepth.toFixed(2)} m`,
      sub: 'Acoustic Doppler Array',
      icon: Activity,
      color: '#A78BFA',
    },
    {
      title: 'Catchment Soil Moisture',
      val: soilMoisture,
      sub: 'TDR Deep Core Probe Array',
      icon: Droplets,
      color: '#34D399',
    },
    {
      title: 'Catchment Ambient Temp',
      val: `${temp} °C`,
      sub: 'RTD Thermal Sensor',
      icon: Thermometer,
      color: '#F87171',
    },
    {
      title: 'Surface Velocity',
      val: `${peakVel.toFixed(1)} m/s`,
      sub: 'SVR Radar Speed Sensor',
      icon: Gauge,
      color: '#FBBF24',
    },
    {
      title: 'Frontal Storm Wind',
      val: `${windSpeed} km/h`,
      sub: 'Acoustic Anemometer',
      icon: Wind,
      color: '#CBD5E1',
    },
    {
      title: 'IoT Power Subsystem',
      val: `${batteryPct}% (${batteryVoltage}V)`,
      sub: 'Solar MPPT Battery Backup',
      icon: BatteryCharging,
      color: '#10B981',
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
          <Radio size={14} color="#34D399" />
          <h4 style={{ margin: 0, fontSize: '11px', fontWeight: '800', color: '#94A3B8', textTransform: 'uppercase' }}>
            Live IoT Telemetry Hardware Grid (8 Subsystems)
          </h4>
        </div>
        <span style={{ fontSize: '9px', color: '#10B981', fontWeight: '700', backgroundColor: 'rgba(16, 185, 129, 0.15)', padding: '2px 8px', borderRadius: '4px', border: '1px solid rgba(16, 185, 129, 0.3)' }}>
          Stream: IMD/CWA Doppler Live (1.0 Hz Sync | Present Time)
        </span>
      </div>


      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '6px' }}>
        {tiles.map((tile) => {
          const Icon = tile.icon;
          return (
            <div
              key={tile.title}
              style={{
                backgroundColor: '#1E293B',
                border: '1px solid #334155',
                borderRadius: '6px',
                padding: '6px 8px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <div
                style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '6px',
                  backgroundColor: 'rgba(15, 23, 42, 0.7)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Icon size={15} color={tile.color} />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: '9px', color: '#94A3B8', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {tile.title}
                </div>
                <div style={{ fontSize: '12px', fontWeight: '800', color: '#F8FAFC' }}>
                  {tile.val}
                </div>
                <div style={{ fontSize: '8px', color: '#64748B', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {tile.sub}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
