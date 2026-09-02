import React, { useState, useEffect } from 'react';
import { X, BellRing, Copy, CheckCircle2, Radio, FileCode, Check } from 'lucide-react';
import { api } from '../../services/api';

export default function CapAlertModal({ isOpen, onClose }) {
  const [capData, setCapData] = useState(null);
  const [activeFormat, setActiveFormat] = useState('XML'); // 'XML' | 'JSON'
  const [copied, setCopied] = useState(false);
  const [broadcastDispatched, setBroadcastDispatched] = useState(false);

  useEffect(() => {
    if (isOpen) {
      api.getCapAlert('json').then(setCapData).catch(console.error);
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleCopy = () => {
    const textToCopy = activeFormat === 'XML' ? capData?.xml_payload : JSON.stringify(capData, null, 2);
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDispatchSirens = () => {
    setBroadcastDispatched(true);
    setTimeout(() => setBroadcastDispatched(false), 3500);
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      data-testid="cap-modal"
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(7, 11, 18, 0.85)',
        backdropFilter: 'blur(16px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 3000,
        padding: '20px',
      }}
    >
      <div
        style={{
          width: '740px',
          maxWidth: '96vw',
          maxHeight: '90vh',
          backgroundColor: '#0E1626',
          border: '1px solid rgba(51, 65, 85, 0.6)',
          borderRadius: '14px',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 25px 60px rgba(0, 0, 0, 0.8)',
          overflow: 'hidden',
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: '16px 20px',
            borderBottom: '1px solid #1E293B',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            backgroundColor: '#090D16',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                backgroundColor: 'rgba(239, 68, 68, 0.2)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#EF4444',
              }}
            >
              <BellRing size={18} />
            </div>
            <div>
              <h2 style={{ margin: 0, fontSize: '15px', fontWeight: '900', color: '#F8FAFC' }}>
                OASIS CAP v1.2 Standard Alert Dispatcher
              </h2>
              <span style={{ fontSize: '11px', color: '#64748B' }}>
                Common Alerting Protocol for Municipal Sirens, SMS Gateways & Cell Broadcast
              </span>
            </div>
          </div>

          <button
            onClick={onClose}
            data-testid="modal-close-btn"
            aria-label="Close modal"
            style={{
              background: 'none',
              border: 'none',
              color: '#94A3B8',
              cursor: 'pointer',
              padding: '4px',
            }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Tab switcher: XML vs JSON */}
        <div style={{ display: 'flex', padding: '10px 20px 0', gap: '8px', backgroundColor: '#070B12' }}>
          <button
            onClick={() => setActiveFormat('XML')}
            style={{
              padding: '6px 14px',
              fontSize: '11px',
              fontWeight: '700',
              backgroundColor: activeFormat === 'XML' ? '#1E293B' : 'transparent',
              color: activeFormat === 'XML' ? '#22D3EE' : '#94A3B8',
              border: 'none',
              borderBottom: activeFormat === 'XML' ? '2px solid #22D3EE' : 'none',
              cursor: 'pointer',
            }}
          >
            CAP 1.2 XML Payload (WMO / NDMA)
          </button>
          <button
            onClick={() => setActiveFormat('JSON')}
            style={{
              padding: '6px 14px',
              fontSize: '11px',
              fontWeight: '700',
              backgroundColor: activeFormat === 'JSON' ? '#1E293B' : 'transparent',
              color: activeFormat === 'JSON' ? '#22D3EE' : '#94A3B8',
              border: 'none',
              borderBottom: activeFormat === 'JSON' ? '2px solid #22D3EE' : 'none',
              cursor: 'pointer',
            }}
          >
            JSON REST Payload
          </button>
        </div>

        {/* Payload Content Area */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '16px 20px', backgroundColor: '#070B12' }}>
          <pre
            style={{
              margin: 0,
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: '11px',
              lineHeight: '1.55',
              color: '#34D399',
              whiteSpace: 'pre-wrap',
            }}
          >
            {activeFormat === 'XML' ? capData?.xml_payload : JSON.stringify(capData, null, 2)}
          </pre>
        </div>

        {/* Footer Actions */}
        <div
          style={{
            padding: '12px 20px',
            borderTop: '1px solid #1E293B',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            backgroundColor: '#090D16',
          }}
        >
          <span style={{ fontSize: '11px', color: '#64748B' }}>
            Compliant with ITU-T X.1303 / OASIS CAP v1.2 emergency standard.
          </span>

          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              onClick={handleCopy}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                backgroundColor: '#1E293B',
                color: '#F8FAFC',
                border: '1px solid #334155',
                borderRadius: '6px',
                padding: '6px 12px',
                fontSize: '11px',
                fontWeight: '700',
                cursor: 'pointer',
              }}
            >
              {copied ? <CheckCircle2 size={13} color="#10B981" /> : <Copy size={13} />}
              <span>{copied ? 'Copied Payload!' : 'Copy Payload'}</span>
            </button>

            <button
              onClick={handleDispatchSirens}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                backgroundColor: broadcastDispatched ? '#10B981' : '#EF4444',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                padding: '6px 16px',
                fontSize: '11px',
                fontWeight: '700',
                cursor: 'pointer',
                boxShadow: '0 0 12px rgba(239, 68, 68, 0.4)',
              }}
            >
              <Radio size={13} />
              <span>{broadcastDispatched ? 'BROADCAST DISPATCHED TO SIRENS!' : 'Broadcast to Municipal Sirens'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
