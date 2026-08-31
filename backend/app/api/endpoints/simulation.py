from typing import Any
from fastapi import APIRouter, HTTPException, status
from ...engine.hydrodynamic_sim import hydro_engine
from ...engine.mesh_warper import mesh_warper

from ...models.schemas import (
    CellTelemetryResponse,
    ScenarioType,
    SimulationFrame,
    SimulationRequest,
    SimulationResult,
)

router = APIRouter()

# In-memory scenario cache for instant timeline scrubbing
_scenario_cache: dict[str, SimulationResult] = {}


@router.post(
    "/run",
    response_model=SimulationResult,
    status_code=status.HTTP_200_OK,
)
async def run_simulation(request: SimulationRequest) -> SimulationResult:
    """
    Executes real-time 2D hydrodynamic simulation for the Wayanad, Kerala basin
    using the PINN surrogate model with AI Safety verification.
    """
    try:
        result = hydro_engine.run_scenario(request)
        _scenario_cache[result.scenario_id] = result
        return result
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Simulation Engine Failure: {str(e)}",
        )


@router.get(
    "/scenarios",
    status_code=status.HTTP_200_OK,
)
async def get_preset_scenarios() -> list[dict[str, Any]]:
    """Returns curated extreme monsoon disaster scenarios calibrated for Wayanad, Kerala."""
    return [
        {
            "id": "scenario_wayanad_2024_cloudburst",
            "name": "2024 Wayanad Extreme Cloudburst (180 mm/h)",
            "scenario_type": ScenarioType.WAYANAD_CLOUDBURST.value,
            "description": "Historical disaster calibration: extreme multi-hour cloudburst over Vellarimala slopes, inundating Mundakkai and collapsing Chooralmala bridge.",
            "breach_volume_m3": 0.0,
            "rainfall_rate_mm_h": 180.0,
            "recommended_hour": 6,
        },
        {
            "id": "scenario_chooralmala_debris",
            "name": "Vellarimala Landslide & River Debris Surge",
            "scenario_type": ScenarioType.CHOORALMALA_DEBRIS_FLOW.value,
            "description": "Steep slope debris-laden torrent with rapid hydraulic wave propagation along the Iruvanjippuzha river corridor.",
            "breach_volume_m3": 120000.0,
            "rainfall_rate_mm_h": 140.0,
            "recommended_hour": 4,
        },
        {
            "id": "scenario_extreme_monsoon",
            "name": "Continuous Southwest Monsoon Inundation (110 mm/h)",
            "scenario_type": ScenarioType.EXTREME_MONSOON.value,
            "description": "Sustained monsoon front driving widespread overland saturation and submerging low-elevation plantation access roads.",
            "breach_volume_m3": 0.0,
            "rainfall_rate_mm_h": 110.0,
            "recommended_hour": 10,
        },
        {
            "id": "scenario_dam_overflow",
            "name": "Banasura Sagar Dam Emergency Spillway Discharge",
            "scenario_type": ScenarioType.DAM_BREACH.value,
            "description": "Controlled high-volume discharge into downstream tributaries during peak reservoir capacity.",
            "breach_volume_m3": 250000.0,
            "rainfall_rate_mm_h": 40.0,
            "recommended_hour": 8,
            "region": "wayanad",
        },
        {
            "id": "scenario_minxiong_gaemi_2024",
            "name": "2024 Typhoon Gaemi Inundation (Minxiong Township)",
            "scenario_type": ScenarioType.WAYANAD_CLOUDBURST.value,
            "description": "Extreme convective rainfall inundating agricultural terraces, Chiayi Christian Hospital access road, and railway underpass.",
            "breach_volume_m3": 0.0,
            "rainfall_rate_mm_h": 190.0,
            "recommended_hour": 8,
            "region": "minxiong",
        },
        {
            "id": "scenario_minxiong_drainage_choke",
            "name": "Sanxing Creek Pumping Failure & Urban Backflow",
            "scenario_type": ScenarioType.CHOORALMALA_DEBRIS_FLOW.value,
            "description": "Drainage capacity exceeded along Sanxing channel causing backwater surcharge into central Minxiong residential corridors.",
            "breach_volume_m3": 85000.0,
            "rainfall_rate_mm_h": 135.0,
            "recommended_hour": 5,
            "region": "minxiong",
        },
    ]


@router.get(
    "/frame/{scenario_id}/{hour}",
    response_model=SimulationFrame,
    status_code=status.HTTP_200_OK,
)
async def get_simulation_frame(scenario_id: str, hour: int) -> SimulationFrame:
    """Returns a specific hourly snapshot frame from the cached simulation run."""
    if scenario_id not in _scenario_cache:
        default_req = SimulationRequest(
            scenario_type=ScenarioType.WAYANAD_CLOUDBURST,
            rainfall_rate_mm_h=140.0,
        )
        res = hydro_engine.run_scenario(default_req)
        _scenario_cache[scenario_id] = res

    sim = _scenario_cache[scenario_id]
    if 0 <= hour < len(sim.frames):
        return sim.frames[hour]

    raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Frame hour {hour} not found.")


@router.get(
    "/cell-telemetry",
    response_model=CellTelemetryResponse,
    status_code=status.HTTP_200_OK,
)
async def get_cell_telemetry(
    row: int,
    col: int,
    scenario_id: str | None = None,
    region: str = "wayanad",
) -> CellTelemetryResponse:
    """
    Returns the 50-step depth hydrograph, velocity, elevation, and terrain slope
    for a specific computational cell (row, col) on the active regional grid.
    """
    try:
        telemetry = hydro_engine.get_cell_telemetry(row=row, col=col, scenario_id=scenario_id, region=region)
        return telemetry
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Cell Telemetry Query Error: {str(e)}",
        )


@router.get(
    "/cross-section",
    status_code=status.HTTP_200_OK,
)
async def get_cross_section(
    row: int = 24,
    step: int = 18,
    region: str = "wayanad",
) -> dict[str, Any]:
    """
    Dynamic 3D Inundation & Terrain Elevation Profile.
    Returns transverse cross-section slice across the river valley at row, step, and region.
    """
    try:
        return hydro_engine.get_cross_section_slice(row=row, step=step, region=region)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Cross-Section Slice Error: {str(e)}",
        )


@router.get(
    "/qgis-export",
    status_code=status.HTTP_200_OK,
)
async def export_qgis_grid(
    step: int = 18,
    region: str = "wayanad",
) -> dict[str, Any]:
    """
    QGIS GeoTIFF / Vector Layer Export Pipeline.
    Returns standard ASCII Raster Grid metadata and raster content for QGIS 3.x ingestion.
    """
    try:
        content = hydro_engine.export_qgis_ascii_grid(step=step, region=region)
        return {
            "format": "ESRI_ASCII_GRID",
            "region": region,
            "step": step,
            "filename": f"hydrotwin_{region}_t{step:02d}.asc",
            "qgis_import_guide": "In QGIS: Layer -> Add Layer -> Add Raster Layer -> Select this .asc file.",
            "ascii_content": content,
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"QGIS Export Error: {str(e)}",
        )


@router.post("/warp-mesh", status_code=status.HTTP_200_OK)
async def warp_dem_mesh(
    region: str = "wayanad",
    scour_depth_m: float = 1.4,
    debris_accumulation_m: float = 2.2,
):
    """
    Applies InSAR line-of-sight and drone LiDAR dynamic bathymetry mesh warping to DEM.
    """
    try:
        return mesh_warper.generate_warped_dem_grid(
            region=region,
            scour_depth_m=scour_depth_m,
            debris_accumulation_m=debris_accumulation_m,
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Mesh Warping Error: {str(e)}",
        )


