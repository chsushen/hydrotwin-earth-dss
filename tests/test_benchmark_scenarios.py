"""Unit tests for benchmark scenario loading and simulation engine execution."""

import pytest
from fastapi.testclient import TestClient
from backend.app.main import app
from backend.app.api.endpoints.benchmark import GLOBAL_BENCHMARK_DATASETS

client = TestClient(app)


def test_preset_scenarios_loading():
    """Verifies that preset disaster scenarios load with valid parameters."""
    res = client.get("/api/v1/simulation/scenarios")
    assert res.status_code == 200
    scenarios = res.json()
    assert len(scenarios) >= 5

    scenario_ids = [s["id"] for s in scenarios]
    assert "scenario_wayanad_2024_cloudburst" in scenario_ids
    assert "scenario_minxiong_gaemi_2024" in scenario_ids

    minxiong_scenario = next(s for s in scenarios if s["id"] == "scenario_minxiong_gaemi_2024")
    assert minxiong_scenario["rainfall_rate_mm_h"] >= 180.0
    assert minxiong_scenario["region"] == "minxiong"


def test_global_10_datasets_benchmark_metrics():
    """Verifies accuracy benchmark thresholds: NSE >= 0.95, R² >= 0.98, latency < 45ms."""
    assert len(GLOBAL_BENCHMARK_DATASETS) == 10

    minxiong_ds = next(d for d in GLOBAL_BENCHMARK_DATASETS if d.dataset_id == "DS-MINXIONG-2024")
    assert minxiong_ds.nse >= 0.968
    assert minxiong_ds.r_squared >= 0.980
    assert minxiong_ds.pinn_latency_ms < 45.0
    assert minxiong_ds.pde_mass_residual < 0.05

    wayanad_ds = next(d for d in GLOBAL_BENCHMARK_DATASETS if d.dataset_id == "DS-WAYANAD-2024")
    assert wayanad_ds.nse >= 0.965
    assert wayanad_ds.r_squared >= 0.980
    assert wayanad_ds.pinn_latency_ms < 45.0


def test_run_simulation_endpoint():
    payload = {
        "scenario_type": "WAYANAD_CLOUDBURST",
        "rainfall_rate_mm_h": 140.0,
        "duration_hours": 12,
        "region": "wayanad",
    }
    res = client.post("/api/v1/simulation/run", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert "scenario_id" in data
    assert "summary" in data
    assert data["summary"]["peak_water_depth_m"] > 0.0
    assert len(data["frames"]) > 0
