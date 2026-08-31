from enum import Enum
from typing import Any
from pydantic import BaseModel, Field


class ScenarioType(str, Enum):
    WAYANAD_CLOUDBURST = "WAYANAD_CLOUDBURST"
    CHOORALMALA_DEBRIS_FLOW = "CHOORALMALA_DEBRIS_FLOW"
    EXTREME_MONSOON = "EXTREME_MONSOON"
    DAM_BREACH = "DAM_BREACH"
    STORM_SURGE = "STORM_SURGE"


class SensorStatus(str, Enum):
    NORMAL = "NORMAL"
    ADVISORY = "ADVISORY"
    WARNING = "WARNING"
    CRITICAL = "CRITICAL"


class AIConfidenceMetrics(BaseModel):
    confidence_score: float = Field(ge=0.0, le=1.0)
    max_uncertainty_sigma: float
    mean_uncertainty_sigma: float
    status: str
    fallback_active: bool
    reason: str
    pde_mass_residual: float = 0.04
    physics_consistency_score: float = 96.5


class BenchmarkMetrics(BaseModel):
    rmse_meters: float
    mae_meters: float
    r_squared: float
    pinn_latency_ms: float
    hec_ras_latency_ms: float
    speedup_factor: float
    evaluation_status: str


class HydrographPoint(BaseModel):
    hour: str
    hec_ras_depth_m: float
    pinn_depth_m: float
    residual_error_m: float


class BenchmarkResponse(BaseModel):
    time_hour: float
    rainfall_rate_mm_h: float
    metrics: BenchmarkMetrics
    hydrograph_comparison: list[HydrographPoint]


class DatasetBenchmarkItem(BaseModel):
    dataset_id: str
    name: str
    region_category: str
    country: str
    event_year: int
    grid_resolution_m: float
    hec_ras_rmse_m: float
    mae_m: float
    r_squared: float
    pinn_latency_ms: float
    speedup_factor: float
    validation_status: str
    nse: float = 0.968
    csi_threat_score: float = 0.935
    pde_mass_residual: float = 0.0308


class MultiRegionBenchmarkResponse(BaseModel):
    global_avg_rmse_m: float
    global_avg_speedup: float
    global_avg_r_squared: float
    global_avg_nse: float = 0.968
    global_avg_csi: float = 0.935
    datasets: list[DatasetBenchmarkItem]



class InfrastructureAsset(BaseModel):
    asset_id: str
    name: str
    category: str  # BRIDGE, HOSPITAL_PHC, RELIEF_CAMP, DISTRICT_HQ, FIRE_STATION, PUMP_STATION
    lat: float
    lon: float
    grid_r: int
    grid_c: int
    elevation_m: float
    water_depth_m: float
    status: str  # SAFE, ALERT, CUTOFF_SUBMERGED


class CellTelemetryPoint(BaseModel):
    step: int
    time_label: str
    depth_m: float
    velocity_ms: float
    rainfall_intensity_mm_h: float


class CellTelemetryResponse(BaseModel):
    row: int
    col: int
    lat: float
    lon: float
    region: str = "wayanad"
    land_use: str = "Mountain River Valley / Alluvial Corridor"
    probability_pct: float = 85.0
    elevation_m: float
    slope_deg: float
    current_depth_m: float
    peak_depth_m: float
    current_velocity_ms: float
    peak_velocity_ms: float
    current_risk: str
    hydrograph: list[CellTelemetryPoint] = Field(default_factory=list)


class SimulationRequest(BaseModel):
    scenario_type: ScenarioType = ScenarioType.WAYANAD_CLOUDBURST
    rainfall_rate_mm_h: float = Field(default=160.0, ge=0.0, le=350.0)
    breach_volume_m3: float = Field(default=0.0, ge=0.0)
    storm_surge_height_m: float = Field(default=0.0, ge=0.0, le=10.0)
    steps: int = Field(default=50, ge=1, le=100)
    duration_hours: int = Field(default=24, ge=1, le=48)
    region: str = Field(default="wayanad", description="Selected region: 'wayanad' or 'minxiong'")


class HistogramBin(BaseModel):
    depth_range: str
    count: int
    percentage: float


class SimulationFrame(BaseModel):
    step: int = 0
    hour: int = 0
    time_label: str
    max_depth_m: float
    mean_depth_m: float
    inundated_area_km2: float
    peak_velocity_ms: float
    total_water_volume_m3: float
    rainfall_intensity_mm_h: float = 0.0
    inundated_cells_count: int = 0
    high_risk_area_km2: float = 0.0
    peak_hazard_cell_id: int = 0
    risk_distribution: dict[str, int] = Field(default_factory=dict)

    infrastructure_status: list[InfrastructureAsset] = Field(default_factory=list)
    ai_confidence: AIConfidenceMetrics | None = None
    depth_histogram: list[HistogramBin] = Field(default_factory=list)
    geojson_flood_layer: dict[str, Any] = Field(default_factory=dict)


class SimulationResult(BaseModel):
    scenario_id: str
    scenario_type: str
    frames: list[SimulationFrame]
    summary: dict[str, Any]


class SensorTelemetry(BaseModel):
    sensor_id: str
    name: str
    station_type: str
    lat: float
    lon: float
    water_level_m: float
    flood_stage_m: float
    discharge_m3s: float
    rate_of_change_cm_min: float
    status: SensorStatus
    battery_pct: int
    timestamp: str


class ShelterInfo(BaseModel):
    shelter_id: str
    name: str
    lat: float
    lon: float
    elevation_m: float
    total_capacity: int
    current_occupancy: int
    status: str


class EvacuationRequest(BaseModel):
    origin_lat: float
    origin_lon: float
    destination_shelter_id: str | None = None
    time_hour: int = 0
    step: int | None = None
    vehicle_type: str = "VEHICLE"
    region: str = "wayanad"



class RouteWaypoint(BaseModel):
    lat: float
    lon: float
    flood_depth_m: float
    is_safe: bool


class EvacuationPlan(BaseModel):
    route_id: str
    success: bool
    origin: tuple[float, float]
    destination_shelter: ShelterInfo | None = None
    total_distance_km: float
    estimated_time_minutes: float
    route_geojson: dict[str, Any]
    path_waypoints: list[RouteWaypoint] = Field(default_factory=list)
    invalidated_edges_count: int
    invalidated_edges_coords: list[list[list[float]]] = Field(default_factory=list)
    message: str


class ShelterAllocationItem(BaseModel):
    shelter_id: str
    name: str
    allocated_count: int
    current_occupancy: int
    total_capacity: int
    remaining_capacity: int
    occupancy_pct: float
    distance_km: float
    status: str


class ShelterAllocationResponse(BaseModel):
    total_displaced: int
    total_allocated: int
    unassigned_count: int
    allocations: list[ShelterAllocationItem]
    timestamp: str


class CrossSectionPoint(BaseModel):
    col: int
    lon: float
    elevation_m: float
    water_depth_m: float
    water_surface_m: float
    velocity_ms: float


class CrossSectionResponse(BaseModel):
    row: int
    lat: float
    step: int
    time_label: str
    points: list[CrossSectionPoint]
    channel_min_elev_m: float
    max_depth_m: float


class SatelliteHyetographPoint(BaseModel):
    step: int
    time_hour: float
    synthetic_rain_mm_h: float
    radar_observed_mm_h: float
    variance_sigma: float
    source: str


class CAPAlertBroadcast(BaseModel):
    identifier: str
    sender: str
    sent: str
    status: str
    msg_type: str
    scope: str
    category: str
    event: str
    urgency: str
    severity: str
    certainty: str
    headline: str
    description: str
    instruction: str
    area_desc: str
    xml_payload: str

