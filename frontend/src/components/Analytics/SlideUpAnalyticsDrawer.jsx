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

export default function SlideUpAnalyticsDrawer({
  currentFrame,
  simulationResult,
  currentStep = 0,
  benchmarkData,
  onLocateCell,
  currentRegion = 'wayanad',
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('CHARTS'); // 'CHARTS' | 'IOT' | 'BENCHMARK' | 'ALERTS'

  const tabs = [
    { id: 'CHARTS', label: '8 Recharts Panels', icon: BarChart2, color: '#38BDF8' },
    { id: 'IOT', label: '8 IoT Telemetry Sensors', icon: Radio, color: '#34D399' },
    { id: 'BENCHMARK', label: 'HEC-RAS vs PINN Benchmarks', icon: Award, color: '#FBBF24' },
    { id: 'ALERTS', label: 'Incident Alerts Bulletin', icon: ShieldAlert, color: '#EF4444' },
  ];

  return (
    <>
      {/* 1. Tucked Bottom Pill Button (When Drawer is Closed) */}
      {!isOpen && (
        <div
          style={{
            position: 'absolute',
            bottom: '8px',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 45,
          }}
        >
          <button
            onClick={() => setIsOpen(true)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              backgroundColor: 'rgba(15, 23, 42, 0.9)',
              backdropFilter: 'blur(12px)',
              border: '1px solid rgba(51, 65, 85, 0.8)',
              borderRadius: '9999px',
              padding: '6px 16px',
              color: '#38BDF8',
              fontSize: '11px',
              fontWeight: '800',
              cursor: 'pointer',
              boxShadow: '0 6px 24px rgba(0, 0, 0, 0.5)',
              transition: 'all 0.15s ease',
            }}
          >
            <ChevronUp size={14} />
            <span>Expand Analytics Dashboard ▲</span>
          </button>
        </div>
      )}

      {/* 2. Slide-Up Drawer Overlay (When Drawer is Open) */}
      {isOpen && (
        <div
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: '380px',
            backgroundColor: 'rgba(11, 15, 25, 0.94)',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            borderTop: '1px solid rgba(51, 65, 85, 0.8)',
            zIndex: 60,
            display: 'flex',
            flexDirection: 'column',
            boxShadow: '0 -10px 40px rgba(0, 0, 0, 0.7)',
            animation: 'slideUp 0.25s ease',
          }}
        >
          {/* Drawer Header: Tab Selectors & Minimize Button */}
          <div
            style={{
              height: '42px',
              backgroundColor: '#070D1E',
              borderBottom: '1px solid #1E293B',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '0 16px',
              flexShrink: 0,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      backgroundColor: isActive ? 'rgba(30, 41, 59, 0.9)' : 'transparent',
                      border: isActive ? `1px solid ${tab.color}60` : '1px solid transparent',
                      borderBottom: isActive ? `2px solid ${tab.color}` : '1px solid transparent',
                      borderRadius: '6px 6px 0 0',
                      padding: '7px 14px',
                      color: isActive ? '#F8FAFC' : '#94A3B8',
                      fontSize: '11px',
                      fontWeight: '700',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    <Icon size={14} color={isActive ? tab.color : '#64748B'} />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <button
              onClick={() => setIsOpen(false)}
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
              }}
            >
              <ChevronDown size={14} />
              <span>Minimize Drawer ▼</span>
            </button>
          </div>

          {/* Drawer Body */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '12px 18px' }}>
            {/* Tab 1: 8 Dynamic Recharts */}
            {activeTab === 'CHARTS' && (
              <HydroMetrics
                currentFrame={currentFrame}
                simulationResult={simulationResult}
                currentStep={currentStep}
              />
            )}

            {/* Tab 2: Live IoT Sensor Stream */}
            {activeTab === 'IOT' && (
              <div style={{ maxWidth: '900px', margin: '0 auto' }}>
                <IoTMonitoringGrid currentFrame={currentFrame} />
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
              <div style={{ maxWidth: '900px', margin: '0 auto' }}>
                <FloodAlertsBulletin
                  currentFrame={currentFrame}
                  onLocateCell={(r, c) => {
                    onLocateCell(r, c);
                    setIsOpen(false); // Close drawer to see located cell on map
                  }}
                  onOpenAnalysis={(alt) => {
                    onLocateCell(alt.r, alt.c);
                    setIsOpen(false);
                  }}
                  currentRegion={currentRegion}
                />
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
