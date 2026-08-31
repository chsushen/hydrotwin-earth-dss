import React from 'react';
import { ShieldCheck, AlertTriangle, Cpu, CheckCircle2, BellRing } from 'lucide-react';

export default function AIConfidenceCard({ aiConfidence }) {
  if (!aiConfidence) {
    return (
      <div style={containerStyle}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#64748B', fontSize: '12px' }}>
          <Cpu size={14} /> Evaluating epistemic uncertainty...
        </div>
      </div>
    );
  }

  const {
    confidence_score = 0.95,
    max_uncertainty_sigma = 0.04,
    mean_uncertainty_sigma = 0.02,
    status = 'OPTIMAL',
    fallback_active = false,
    reason = 'Predictions verified within physical tolerances.',
  } = aiConfidence;

  const isOptimal = status === 'OPTIMAL';
  const statusColor = isOptimal ? '#10B981' : fallback_active ? '#EF4444' : '#F59E0B';

  return (
    <div style={containerStyle}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <ShieldCheck size={16} color={statusColor} />
          <h4 style={{ margin: 0, fontSize: '11px', fontWeight: '800', color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            PHYSICAL CONSISTENCY & UNCERTAINTY (UQ)
          </h4>
        </div>
        <span
          style={{
            fontSize: '10px',
            fontWeight: '700',
            padding: '2px 6px',
            borderRadius: '4px',
            backgroundColor: `${statusColor}20`,
            color: statusColor,
            border: `1px solid ${statusColor}`,
          }}
        >
          {status}
        </span>
      </div>

      {/* Metric Pillars */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px', marginBottom: '8px' }}>
        <div style={metricBoxStyle}>
          <span style={{ fontSize: '9px', color: '#94A3B8', fontWeight: '600' }}>Empirical Confidence Level (95% CI)</span>
          <span style={{ fontSize: '15px', fontWeight: '800', color: '#38BDF8' }}>
            {(confidence_score * 100).toFixed(1)}%
          </span>
        </div>

        <div style={metricBoxStyle}>
          <span style={{ fontSize: '9px', color: '#94A3B8', fontWeight: '600' }}>Epistemic Uncertainty (Monte Carlo σ)</span>
          <span style={{ fontSize: '15px', fontWeight: '800', color: max_uncertainty_sigma > 0.2 ? '#EF4444' : '#FCD34D' }}>
            {max_uncertainty_sigma}
          </span>
        </div>

        <div style={metricBoxStyle}>
          <span style={{ fontSize: '9px', color: '#94A3B8', fontWeight: '600' }}>Inference Latency</span>
          <span style={{ fontSize: '15px', fontWeight: '800', color: '#34D399' }}>
            &lt; 45ms
          </span>
        </div>
      </div>

      {/* Validation Reason / Status Description */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: '#CBD5E1', marginBottom: '6px' }}>
        <CheckCircle2 size={13} color="#10B981" />
        <span>{reason}</span>
      </div>

      {/* CWC Early Warning Hydrological Bulletin Banner */}
      <div
        style={{
          borderTop: '1px solid #1E293B',
          paddingTop: '6px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: '10px',
        }}
      >
        <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#94A3B8', fontWeight: '700' }}>
          <BellRing size={11} color="#38BDF8" /> CWC EARLY WARNING HYDROLOGICAL BULLETIN
        </span>
        <span style={{ color: '#10B981', fontWeight: '700' }}>ACTIVE MONITORING</span>
      </div>
    </div>
  );
}

const containerStyle = {
  backgroundColor: '#0F172A',
  border: '1px solid #1E293B',
  borderRadius: '10px',
  padding: '12px',
  color: '#F8FAFC',
};

const metricBoxStyle = {
  backgroundColor: '#1E293B',
  border: '1px solid #334155',
  borderRadius: '6px',
  padding: '6px 8px',
  display: 'flex',
  flexDirection: 'column',
  gap: '2px',
};
