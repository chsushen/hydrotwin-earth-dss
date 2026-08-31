import React, { useState } from 'react';
import {
  BarChart2,
  Radio,
  Award,
  ShieldAlert,
  ChevronUp,
  ChevronDown,
} from 'lucide-react';
import HydroMetrics from './HydroMetrics';
import IoTMonitoringGrid from './IoTMonitoringGrid';
import BenchmarkPanel from './BenchmarkPanel';
import FloodAlertsBulletin from './FloodAlertsBulletin';
import SystemHealthBar from './SystemHealthBar';

export default function BottomMultiTabDock({
  currentFrame,
  simulationResult,
  currentStep = 0,
  benchmarkData,
  onLocateCell,
  currentRegion = 'wayanad',
  forceExpanded = false,
}) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [activeTab, setActiveTab] = useState('CHARTS'); // 'CHARTS' | 'IOT' | 'BENCHMARK' | 'ALERTS'

  React.useEffect(() => {
    if (forceExpanded) {
      setIsExpanded(true);
    }
  }, [forceExpanded]);


  const tabs = [
    { id: 'CHARTS', label: '8 Dynamic Recharts', icon: BarChart2, color: '#06B6D4' },
    { id: 'IOT', label: 'Live IoT Sensor Stream (8 Tiles)', icon: Radio, color: '#10B981' },
    { id: 'BENCHMARK', label: 'Model Benchmarks (PINN vs HEC-RAS)', icon: Award, color: '#F59E0B' },
    { id: 'ALERTS', label: 'Incident Alerts Bulletin', icon: ShieldAlert, color: '#EF4444' },
  ];

  return (
    <div
      style={{
        backgroundColor: '#090D16',
        borderTop: '1px solid #1E293B',
        display: 'flex',
        flexDirection: 'column',
        height: isExpanded ? '340px' : '40px',
        transition: 'height 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
        overflow: 'hidden',
        flexShrink: 0,
        zIndex: 50,
        boxShadow: '0 -4px 20px rgba(0, 0, 0, 0.4)',
      }}
    >
      {/* Dock Bar (Always Visible) */}
      <div
        style={{
          height: '40px',
          backgroundColor: '#0B101D',
          borderBottom: isExpanded ? '1px solid #1E293B' : 'none',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '0 16px',
          flexShrink: 0,
        }}
      >
        {/* Left: Tab Selectors */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = isExpanded && activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  if (!isExpanded) setIsExpanded(true);
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  backgroundColor: isActive ? 'rgba(30, 41, 59, 0.8)' : 'transparent',
                  border: isActive ? `1px solid ${tab.color}60` : '1px solid transparent',
                  borderBottom: isActive ? `2px solid ${tab.color}` : '1px solid transparent',
                  borderRadius: '6px 6px 0 0',
                  padding: '6px 12px',
                  color: isActive ? '#F8FAFC' : '#94A3B8',
                  fontSize: '11px',
                  fontWeight: '700',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
              >
                <Icon size={13} color={isActive ? tab.color : '#64748B'} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Right: Expand / Collapse Toggle */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              backgroundColor: '#1E293B',
              border: '1px solid #334155',
              borderRadius: '6px',
              padding: '4px 10px',
              color: '#94A3B8',
              fontSize: '11px',
              fontWeight: '700',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
            }}
          >
            {isExpanded ? <ChevronDown size={13} /> : <ChevronUp size={13} />}
            <span>{isExpanded ? 'Collapse Drawer ▼' : 'Expand Analytics Dock ▲'}</span>
          </button>
        </div>
      </div>

      {/* Dock Expanded Content Body */}
      {isExpanded && (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          {/* Subsystem Operational Health Strip */}
          <SystemHealthBar currentFrame={currentFrame} />

          {/* Active Tab View */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '10px 16px' }}>
            {/* Tab 1: 8 Dynamic Recharts */}
            {activeTab === 'CHARTS' && (
              <HydroMetrics
                currentFrame={currentFrame}
                simulationResult={simulationResult}
                currentStep={currentStep}
                currentRegion={currentRegion}
              />

            )}

            {/* Tab 2: Live IoT Telemetry Stream */}
            {activeTab === 'IOT' && (
              <div style={{ maxWidth: '960px', margin: '0 auto' }}>
                <IoTMonitoringGrid currentFrame={currentFrame} currentRegion={currentRegion} />
              </div>
            )}

            {/* Tab 3: Model Benchmarks (PINN vs HEC-RAS) */}
            {activeTab === 'BENCHMARK' && (
              <div style={{ maxWidth: '800px', margin: '0 auto' }}>
                <BenchmarkPanel benchmarkData={benchmarkData} />
              </div>
            )}

            {/* Tab 4: Incident Alerts Bulletin */}
            {activeTab === 'ALERTS' && (
              <div style={{ maxWidth: '960px', margin: '0 auto' }}>
                <FloodAlertsBulletin
                  currentFrame={currentFrame}
                  onLocateCell={onLocateCell}
                  onOpenAnalysis={(alt) => onLocateCell && onLocateCell(alt.r, alt.c)}
                  currentRegion={currentRegion}
                />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
