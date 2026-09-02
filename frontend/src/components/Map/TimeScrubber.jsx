import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, RotateCcw, SkipBack, SkipForward, Repeat } from 'lucide-react';

export default function TimeScrubber({
  currentStep = 0,
  maxSteps = 49,
  onChangeStep,
  isPlaying,
  onTogglePlay,
  playbackSpeed = 1,
  onChangeSpeed,
  currentFrame,
}) {
  const [isLooping, setIsLooping] = useState(true);
  const timerRef = useRef(null);

  useEffect(() => {
    if (isPlaying) {
      const intervalMs = Math.max(120, 600 / playbackSpeed);
      timerRef.current = setInterval(() => {
        onChangeStep((prev) => {
          if (prev >= maxSteps) {
            if (isLooping) {
              return 0; // Loop back to start
            } else {
              onTogglePlay(false);
              return maxSteps;
            }
          }
          return prev + 1;
        });
      }, intervalMs);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, isLooping, maxSteps, onChangeStep, onTogglePlay, playbackSpeed]);

  return (
    <div
      style={{
        backgroundColor: 'rgba(14, 22, 38, 0.88)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        border: '1px solid rgba(51, 65, 85, 0.45)',
        borderRadius: '12px',
        padding: '8px 16px',
        color: '#F8FAFC',
        display: 'flex',
        flexDirection: 'column',
        gap: '6px',
        boxShadow: '0 12px 36px -8px rgba(0, 0, 0, 0.6)',
      }}
    >
      {/* Top Header: Scenario Timestamp & Current Metrics */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '10px', color: '#94A3B8', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            50-Step Simulation Horizon
          </span>
          <span
            style={{
              backgroundColor: 'rgba(34, 211, 238, 0.15)',
              border: '1px solid rgba(34, 211, 238, 0.4)',
              borderRadius: '4px',
              padding: '1px 6px',
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: '11px',
              fontWeight: '800',
              color: '#22D3EE',
            }}
          >
            {currentFrame?.time_label || `t_${String(currentStep).padStart(2, '0')}`}
          </span>
          <span style={{ fontSize: '10px', color: '#64748B', fontFamily: "'JetBrains Mono', monospace" }}>
            [Step {currentStep} / {maxSteps}]
          </span>
        </div>

        {currentFrame && (
          <div style={{ display: 'flex', gap: '10px', fontSize: '10px', fontFamily: "'JetBrains Mono', monospace" }}>
            <span style={{ color: '#CBD5E1' }}>
              Rain: <strong style={{ color: '#60A5FA' }}>{currentFrame.rainfall_intensity_mm_h || 0}mm/h</strong>
            </span>
            <span style={{ color: '#CBD5E1' }}>
              Depth:{' '}
              <strong style={{ color: currentFrame.max_depth_m > 1.5 ? '#F87171' : '#22D3EE' }}>
                {currentFrame.max_depth_m}m
              </strong>
            </span>
            <span style={{ color: '#CBD5E1' }}>
              Inundated: <strong style={{ color: '#FBBF24' }}>{currentFrame.inundated_area_km2}km²</strong>
            </span>
          </div>
        )}
      </div>

      {/* Interactive 50-Step Slider Bar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <input
          data-testid="time-scrubber-slider"
          type="range"
          min="0"
          max={maxSteps}
          value={currentStep}
          onChange={(e) => onChangeStep(parseInt(e.target.value, 10))}
          style={{
            flex: 1,
            height: '5px',
            accentColor: '#22D3EE',
            cursor: 'pointer',
          }}
        />
        <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '10px', color: '#64748B', width: '26px' }}>
          t49
        </span>
      </div>

      {/* Control Buttons Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
          <button
            onClick={() => onChangeStep(0)}
            data-testid="reset-t0-btn"
            title="Reset to t0"
            style={btnStyle}
          >
            <RotateCcw size={13} />
          </button>
          <button
            onClick={() => onChangeStep(Math.max(0, currentStep - 1))}
            title="Step Back -1"
            style={btnStyle}
          >
            <SkipBack size={13} />
          </button>
          <button
            onClick={() => onTogglePlay(!isPlaying)}
            data-testid="play-pause-btn"
            title={isPlaying ? "Pause Simulation" : "Play Simulation"}
            style={{
              ...btnStyle,
              backgroundColor: isPlaying ? '#EF4444' : '#0284C7',
              color: 'white',
              width: '28px',
              height: '28px',
              borderRadius: '6px',
            }}
          >
            {isPlaying ? <Pause size={14} /> : <Play size={14} />}
          </button>
          <button
            onClick={() => onChangeStep(Math.min(maxSteps, currentStep + 1))}
            title="Step Forward +1"
            style={btnStyle}
          >
            <SkipForward size={13} />
          </button>
          <button
            onClick={() => setIsLooping(!isLooping)}
            title={`Loop Mode: ${isLooping ? 'ON' : 'OFF'}`}
            style={{
              ...btnStyle,
              backgroundColor: isLooping ? 'rgba(34, 211, 238, 0.2)' : 'transparent',
              borderColor: isLooping ? '#22D3EE' : '#334155',
              color: isLooping ? '#22D3EE' : '#94A3B8',
            }}
          >
            <Repeat size={13} />
          </button>
        </div>

        {/* Speed Selector */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <span style={{ fontSize: '10px', color: '#94A3B8', fontWeight: '600' }}>Speed:</span>
          {[1, 2, 4].map((s) => (
            <button
              key={s}
              onClick={() => onChangeSpeed(s)}
              style={{
                ...btnStyle,
                padding: '2px 6px',
                fontSize: '10px',
                fontWeight: '700',
                backgroundColor: playbackSpeed === s ? '#0284C7' : 'transparent',
                color: playbackSpeed === s ? '#FFFFFF' : '#94A3B8',
                borderColor: playbackSpeed === s ? '#0284C7' : '#334155',
              }}
            >
              {s}x
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

const btnStyle = {
  backgroundColor: '#0E1626',
  border: '1px solid rgba(51, 65, 85, 0.6)',
  borderRadius: '5px',
  color: '#E2E8F0',
  padding: '5px',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  transition: 'all 0.15s ease',
};
