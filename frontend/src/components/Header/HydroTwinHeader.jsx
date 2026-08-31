import React from 'react';
import { Waves, Server, Cpu, Radio, Globe, ChevronDown, FileText, Upload, BellRing, Languages } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export default function HydroTwinHeader({
  currentRegion = 'wayanad',
  onChangeRegion,
  onOpenGlobalBenchmark,
  onOpenSitrep,
  onOpenCustomDomain,
  onOpenCapAlert,
}) {
  const { language, toggleLanguage, t } = useLanguage();

  return (
    <header
      style={{
        height: '52px',
        backgroundColor: '#070B12',
        borderBottom: '1px solid rgba(51, 65, 85, 0.4)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '0 18px',
        flexShrink: 0,
        zIndex: 100,
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.5)',
      }}
    >
      {/* Brand & Mission Badge */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <div
          style={{
            width: '32px',
            height: '32px',
            borderRadius: '8px',
            background: 'linear-gradient(135deg, #0284C7, #06B6D4, #22D3EE)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#070B12',
            boxShadow: '0 0 14px rgba(34, 211, 238, 0.4)',
          }}
        >
          <Waves size={19} />
        </div>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <h1 style={{ margin: 0, fontSize: '15px', fontWeight: '900', letterSpacing: '-0.02em', color: '#F8FAFC' }}>
              {language === 'zh' ? (
                <span>HydroTwin 全球物理AI水災智慧防救災決策支援系統</span>
              ) : (
                <>HydroTwin <span style={{ color: '#22D3EE' }}>Earth DSS</span></>
              )}
            </h1>
            <span
              style={{
                fontSize: '9px',
                fontWeight: '800',
                padding: '2px 6px',
                borderRadius: '4px',
                backgroundColor: 'rgba(34, 211, 238, 0.12)',
                color: '#22D3EE',
                border: '1px solid rgba(34, 211, 238, 0.3)',
                letterSpacing: '0.04em',
              }}
            >
              PINN-SRE v2.5
            </span>
          </div>
          <div style={{ fontSize: '10px', color: '#64748B', fontWeight: '500' }}>
            {t('missionTitle')}
          </div>
        </div>
      </div>


      {/* Subsystem Health Pills, SITREP & Region Selector */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        {/* Core Online */}
        <div style={pillStyle}>
          <span style={greenDotStyle} />
          <Server size={11} color="#94A3B8" />
          <span>FastAPI Core: <strong style={{ color: '#34D399' }}>Online</strong></span>
        </div>

        {/* PINN <42ms */}
        <div style={pillStyle}>
          <span style={greenDotStyle} />
          <Cpu size={11} color="#94A3B8" />
          <span>PINN: <strong style={{ color: '#22D3EE' }}>&lt;42ms</strong></span>
        </div>

        {/* Live Monitoring Badge */}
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
            letterSpacing: '0.03em',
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

        {/* CAP Alert Broadcast Button (Feature 4) */}
        <button
          onClick={onOpenCapAlert}
          title="Open OASIS CAP 1.2 Municipal Siren / Emergency SMS Dispatcher"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '5px',
            backgroundColor: 'rgba(239, 68, 68, 0.15)',
            border: '1px solid rgba(239, 68, 68, 0.4)',
            borderRadius: '6px',
            padding: '5px 10px',
            color: '#F87171',
            fontSize: '11px',
            fontWeight: '700',
            cursor: 'pointer',
            transition: 'all 0.15s ease',
          }}
        >
          <BellRing size={13} />
          <span>{t('capSirenBroadcast')}</span>
        </button>

        {/* SITREP Bulletin Button (Module 4) */}
        <button
          onClick={onOpenSitrep}
          title="Export Standardized Government Emergency Disaster Bulletin"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '5px',
            backgroundColor: 'rgba(245, 158, 11, 0.15)',
            border: '1px solid rgba(245, 158, 11, 0.4)',
            borderRadius: '6px',
            padding: '5px 10px',
            color: '#FBBF24',
            fontSize: '11px',
            fontWeight: '700',
            cursor: 'pointer',
            transition: 'all 0.15s ease',
          }}
        >
          <FileText size={13} />
          <span>{t('oneClickSitrep')}</span>
        </button>

        {/* Global Benchmark Modal Launcher */}
        <button
          onClick={onOpenGlobalBenchmark}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '5px',
            backgroundColor: '#0E1626',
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
          <span>{t('globalBenchmark')}</span>
        </button>

        {/* One-Click Bilingual Language Toggle [ 🌐 EN | 繁中 ] */}
        <button
          onClick={toggleLanguage}
          title="Toggle Bilingual Interface (English / 繁體中文)"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '5px',
            backgroundColor: language === 'zh' ? 'rgba(34, 211, 238, 0.22)' : 'rgba(15, 23, 42, 0.8)',
            border: '1px solid #22D3EE',
            borderRadius: '6px',
            padding: '5px 10px',
            color: '#22D3EE',
            fontSize: '11px',
            fontWeight: '800',
            cursor: 'pointer',
            boxShadow: '0 0 10px rgba(34, 211, 238, 0.25)',
            transition: 'all 0.15s ease',
          }}
        >
          <Globe size={13} />
          <span>{language === 'en' ? '🌐 EN | 繁中' : '🌐 繁中 | EN'}</span>
        </button>


        {/* Region Selector Dropdown with Custom Domain support */}
        <div style={{ position: 'relative' }}>
          <select
            value={currentRegion}
            onChange={(e) => {
              if (e.target.value === 'custom') {
                onOpenCustomDomain();
              } else {
                onChangeRegion(e.target.value);
              }
            }}
            style={{
              backgroundColor: '#0E1626',
              border: '1px solid #22D3EE',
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
            <option value="wayanad">Wayanad Watershed (Kerala, India)</option>
            <option value="minxiong">Minxiong Basin (Chiayi, Taiwan)</option>
            <option value="custom">Custom GeoJSON / DEM Bounding Box...</option>
          </select>
          <div
            style={{
              position: 'absolute',
              right: '9px',
              top: '50%',
              transform: 'translateY(-50%)',
              pointerEvents: 'none',
              color: '#22D3EE',
            }}
          >
            <ChevronDown size={14} />
          </div>
        </div>
      </div>
    </header>
  );
}

const pillStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '5px',
  fontSize: '11px',
  backgroundColor: '#0E1626',
  border: '1px solid rgba(51, 65, 85, 0.5)',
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
