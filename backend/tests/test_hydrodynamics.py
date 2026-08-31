import numpy as np
import pytest
from backend.app.core.config import settings
from backend.app.engine.hydrodynamic_sim import HydrodynamicSimulationEngine
from backend.app.models.schemas import ScenarioType, SimulationRequest


@pytest.fixture
def sim_engine():
    # Use smaller grid for fast unit test execution
    return HydrodynamicSimulationEngine(rows=20, cols=20, cell_size=30.0)


def test_dem_topography_generation(sim_engine):
    dem = sim_engine.dem
    assert dem.shape == (20, 20)
    # North-West (ridge) should be higher than South-East (outlet)
    assert dem[0, 0] > dem[19, 19]
    # No negative elevations
    assert np.all(dem > 0.0)


def test_water_flows_downhill(sim_engine):
    # Setup water mound at top-left
    H = np.zeros((20, 20), dtype=np.float64)
    H[2, 2] = 5.0  # 5m water mound on slope
    initial_volume = np.sum(H) * sim_engine.cell_area

    req = SimulationRequest(
        scenario_type=ScenarioType.DAM_BREACH,
        rainfall_rate_mm_h=0.0,
        duration_hours=1,
    )
    # Step forward 5 timesteps
    for _ in range(5):
        H = sim_engine._step_hydrodynamics(H, req, 1)

    # Water should disperse to neighboring cells
    assert H[2, 2] < 5.0
    assert np.sum(H[1:4, 1:4]) > 0.0
    # Mass conservation: no water created out of nowhere
    final_volume = np.sum(H) * sim_engine.cell_area
    assert abs(final_volume - initial_volume) / initial_volume < 0.02


def test_scenario_run_and_geojson_export(sim_engine):
    req = SimulationRequest(
        scenario_type=ScenarioType.DAM_BREACH,
        breach_volume_m3=50000.0,
        duration_hours=3,
    )
    result = sim_engine.run_scenario(req)

    assert "DAM_BREACH" in result.scenario_id
    assert len(result.frames) == 4  # hour 0, 1, 2, 3
    assert result.summary["peak_water_depth_m"] > 0.0
    assert 0.0 <= result.summary["peak_velocity_ms"] <= 9.0

    # Verify GeoJSON structure
    f1 = result.frames[1]
    assert "type" in f1.geojson_flood_layer
    assert f1.geojson_flood_layer["type"] == "FeatureCollection"
    assert len(f1.depth_histogram) == 4
