import React, { useState } from 'react';
import { X, UploadCloud, MapPin, Check, AlertCircle, Compass } from 'lucide-react';

export default function CustomDomainModal({
  isOpen,
  onClose,
  onApplyCustomDomain,
}) {
  const [northLat, setNorthLat] = useState('11.6200');
  const [southLat, setSouthLat] = useState('11.4800');
  const [westLon, setWestLon] = useState('76.0800');
  const [eastLon, setEastLon] = useState('76.2400');
  const [domainName, setDomainName] = useState('Custom River Basin');
  const [geoJsonUploaded, setGeoJsonUploaded] = useState(false);
  const [fileName, setFileName] = useState('');

  if (!isOpen) return null;

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setFileName(file.name);
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const parsed = JSON.parse(event.target.result);
          if (parsed && parsed.type === 'FeatureCollection') {
            setGeoJsonUploaded(true);
          }
        } catch (err) {
          console.error('Invalid GeoJSON:', err);
        }
      };
      reader.readAsText(file);
    }
  };

  const handleApply = () => {
    onApplyCustomDomain({
      name: domainName,
      north: parseFloat(northLat),
      south: parseFloat(southLat),
      west: parseFloat(westLon),
      east: parseFloat(eastLon),
      center: [(parseFloat(northLat) + parseFloat(southLat)) / 2, (parseFloat(westLon) + parseFloat(eastLon)) / 2],
      geoJsonUploaded,
    });
    onClose();
  };

  return (
    <div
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
          width: '560px',
          maxWidth: '96vw',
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
                backgroundColor: 'rgba(2, 132, 199, 0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#38BDF8',
              }}
            >
              <Compass size={18} />
            </div>
            <div>
              <h2 style={{ margin: 0, fontSize: '15px', fontWeight: '900', color: '#F8FAFC' }}>
                Custom GeoJSON / DEM Domain Importer
              </h2>
              <span style={{ fontSize: '11px', color: '#64748B' }}>
                Ingest custom hydrological catchments & bounding boxes
              </span>
            </div>
          </div>

          <button
            onClick={onClose}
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

        {/* Form Body */}
        <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <label style={{ fontSize: '11px', fontWeight: '700', color: '#CBD5E1', marginBottom: '4px', display: 'block' }}>
              Custom Basin Identifier Name:
            </label>
            <input
              type="text"
              value={domainName}
              onChange={(e) => setDomainName(e.target.value)}
              style={inputStyle}
            />
          </div>

          {/* Bounding Box Coordinates */}
          <div>
            <label style={{ fontSize: '11px', fontWeight: '700', color: '#CBD5E1', marginBottom: '6px', display: 'block' }}>
              Computational Bounding Box (WGS84 Coordinates):
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px' }}>
              <div>
                <span style={subLabel}>North Latitude (°N)</span>
                <input
                  type="number"
                  step="0.0001"
                  value={northLat}
                  onChange={(e) => setNorthLat(e.target.value)}
                  style={inputStyle}
                />
              </div>
              <div>
                <span style={subLabel}>South Latitude (°N)</span>
                <input
                  type="number"
                  step="0.0001"
                  value={southLat}
                  onChange={(e) => setSouthLat(e.target.value)}
                  style={inputStyle}
                />
              </div>
              <div>
                <span style={subLabel}>West Longitude (°E)</span>
                <input
                  type="number"
                  step="0.0001"
                  value={westLon}
                  onChange={(e) => setWestLon(e.target.value)}
                  style={inputStyle}
                />
              </div>
              <div>
                <span style={subLabel}>East Longitude (°E)</span>
                <input
                  type="number"
                  step="0.0001"
                  value={eastLon}
                  onChange={(e) => setEastLon(e.target.value)}
                  style={inputStyle}
                />
              </div>
            </div>
          </div>

          {/* GeoJSON File Upload */}
          <div>
            <label style={{ fontSize: '11px', fontWeight: '700', color: '#CBD5E1', marginBottom: '6px', display: 'block' }}>
              Upload Boundary GeoJSON or DEM Elevation Mask (Optional):
            </label>
            <label
              style={{
                border: '2px dashed #334155',
                borderRadius: '8px',
                padding: '16px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                cursor: 'pointer',
                backgroundColor: geoJsonUploaded ? 'rgba(16, 185, 129, 0.1)' : 'rgba(15, 23, 42, 0.5)',
                borderColor: geoJsonUploaded ? '#10B981' : '#334155',
              }}
            >
              <UploadCloud size={24} color={geoJsonUploaded ? '#10B981' : '#94A3B8'} />
              <span style={{ fontSize: '11px', color: geoJsonUploaded ? '#34D399' : '#CBD5E1', fontWeight: '600' }}>
                {fileName ? `Uploaded: ${fileName}` : 'Drop .geojson or .json catchment boundary file'}
              </span>
              <span style={{ fontSize: '9px', color: '#64748B' }}>
                Auto-generates 50x50 numerical SWE shallow water mesh
              </span>
              <input
                type="file"
                accept=".geojson,.json"
                onChange={handleFileUpload}
                style={{ display: 'none' }}
              />
            </label>
          </div>
        </div>

        {/* Footer */}
        <div
          style={{
            padding: '12px 20px',
            borderTop: '1px solid #1E293B',
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '8px',
            backgroundColor: '#090D16',
          }}
        >
          <button
            onClick={onClose}
            style={{
              backgroundColor: 'transparent',
              color: '#94A3B8',
              border: '1px solid #334155',
              borderRadius: '6px',
              padding: '6px 14px',
              fontSize: '11px',
              fontWeight: '700',
              cursor: 'pointer',
            }}
          >
            Cancel
          </button>

          <button
            onClick={handleApply}
            style={{
              backgroundColor: '#0284C7',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              padding: '6px 16px',
              fontSize: '11px',
              fontWeight: '700',
              cursor: 'pointer',
              boxShadow: '0 0 10px rgba(2, 132, 199, 0.4)',
            }}
          >
            Initialize Domain Simulation
          </button>
        </div>
      </div>
    </div>
  );
}

const inputStyle = {
  width: '100%',
  backgroundColor: '#070B12',
  border: '1px solid #334155',
  borderRadius: '6px',
  color: '#F8FAFC',
  fontSize: '11px',
  padding: '6px 10px',
  outline: 'none',
};

const subLabel = {
  display: 'block',
  fontSize: '9px',
  color: '#94A3B8',
  marginBottom: '2px',
};
