const API_BASE = '/api/v1';

export const api = {
  async getPresetScenarios() {
    const res = await fetch(`${API_BASE}/simulation/scenarios`);
    if (!res.ok) throw new Error('Failed to fetch preset scenarios');
    return res.json();
  },

  async runSimulation(payload) {
    const res = await fetch(`${API_BASE}/simulation/run`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error('Failed to execute simulation run');
    return res.json();
  },

  async getSimulationFrame(scenarioId, hour) {
    const res = await fetch(`${API_BASE}/simulation/frame/${scenarioId}/${hour}`);
    if (!res.ok) throw new Error(`Failed to fetch frame hour ${hour}`);
    return res.json();
  },

  async getBenchmarkComparison(hour = 6, rainfallRate = 140) {
    const res = await fetch(`${API_BASE}/benchmark/compare?hour=${hour}&rainfall_rate_mm_h=${rainfallRate}`);
    if (!res.ok) throw new Error('Failed to fetch PINN vs HEC-RAS benchmark');
    return res.json();
  },

  async getMultiRegionBenchmark() {
    const res = await fetch(`${API_BASE}/benchmark/multi-region`);
    if (!res.ok) throw new Error('Failed to fetch multi-region benchmark suite');
    return res.json();
  },

  async getEmergencyShelters(region = 'wayanad') {
    const res = await fetch(`${API_BASE}/evacuation/shelters?region=${encodeURIComponent(region)}`);
    if (!res.ok) throw new Error('Failed to fetch emergency shelters');
    return res.json();
  },


  async computeEvacuationRoute(originLat, originLon, step = 18, shelterId = null, region = 'wayanad') {
    const res = await fetch(`${API_BASE}/evacuation/route`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        origin_lat: originLat,
        origin_lon: originLon,
        step: step,
        time_hour: Math.round(((step ?? 18) / 49) * 24),
        destination_shelter_id: shelterId,
        region: region,
      }),
    });
    if (!res.ok) throw new Error('Failed to compute evacuation route');
    return res.json();
  },


  async getSensorGauges() {
    const res = await fetch(`${API_BASE}/telemetry/gauges`);
    if (!res.ok) throw new Error('Failed to fetch sensor gauges');
    return res.json();
  },

  async getCellTelemetry(row, col, scenarioId = null, region = 'wayanad') {
    let query = `row=${row}&col=${col}&region=${region}`;
    if (scenarioId) query += `&scenario_id=${scenarioId}`;
    const res = await fetch(`${API_BASE}/simulation/cell-telemetry?${query}`);
    if (!res.ok) throw new Error(`Failed to fetch cell telemetry for (${row}, ${col})`);
    return res.json();
  },

  async getShelterAllocations(displacedCount = 3500) {
    const res = await fetch(`${API_BASE}/evacuation/shelter-allocations?displaced_count=${displacedCount}`);
    if (!res.ok) throw new Error('Failed to fetch shelter allocations');
    return res.json();
  },

  async getCrossSection(row = 24, step = 18, region = 'wayanad') {
    const res = await fetch(`${API_BASE}/simulation/cross-section?row=${row}&step=${step}&region=${region}`);
    if (!res.ok) throw new Error('Failed to fetch valley cross-section profile');
    return res.json();
  },

  async getSatelliteHyetograph(source = 'IMD') {
    const res = await fetch(`${API_BASE}/telemetry/satellite-hyetograph?source=${source}`);
    if (!res.ok) throw new Error('Failed to fetch satellite hyetograph data');
    return res.json();
  },

  async getCapAlert(format = 'json') {
    const res = await fetch(`${API_BASE}/telemetry/cap-broadcast?format=${format}`);
    if (!res.ok) throw new Error('Failed to fetch CAP alert broadcast');
    return format === 'xml' ? res.text() : res.json();
  },

  async getQgisExport(step = 18, region = 'wayanad') {
    const res = await fetch(`${API_BASE}/simulation/qgis-export?step=${step}&region=${region}`);
    if (!res.ok) throw new Error('Failed to fetch QGIS grid export');
    return res.json();
  },

  async getRadarExtrapolation(region = 'wayanad', leadHours = 1.5, rainfallRate = 160.0) {
    const res = await fetch(`${API_BASE}/nowcasting/radar-extrapolation?region=${region}&lead_hours=${leadHours}&rainfall_rate=${rainfallRate}`);
    if (!res.ok) throw new Error('Failed to fetch radar extrapolation');
    return res.json();
  },

  async getSluiceGates(region = 'wayanad', step = 18, depthM = 0.58) {
    const res = await fetch(`${API_BASE}/actuation/sluice-gates?region=${region}&step=${step}&depth_m=${depthM}`);
    if (!res.ok) throw new Error('Failed to fetch sluice gate telemetry');
    return res.json();
  },

  async setSluiceOverride(facilityId, manualOverride, gateOpenPct = 90.0, pumpsActive = 4) {
    const res = await fetch(`${API_BASE}/actuation/override`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        facility_id: facilityId,
        manual_override: manualOverride,
        gate_open_pct: gateOpenPct,
        pumps_active: pumpsActive,
      }),
    });
    if (!res.ok) throw new Error('Failed to set sluice override');
    return res.json();
  },

  async warpMesh(region = 'wayanad', scourDepthM = 1.4, debrisAccumulationM = 2.2) {
    const res = await fetch(`${API_BASE}/simulation/warp-mesh?region=${region}&scour_depth_m=${scourDepthM}&debris_accumulation_m=${debrisAccumulationM}`, {
      method: 'POST',
    });
    if (!res.ok) throw new Error('Failed to compute warped DEM mesh');
    return res.json();
  },

  async getSviDispatch(region = 'wayanad') {
    const res = await fetch(`${API_BASE}/evacuation/svi-dispatch?region=${region}`);
    if (!res.ok) throw new Error('Failed to fetch SVI dispatch plan');
    return res.json();
  },
};


