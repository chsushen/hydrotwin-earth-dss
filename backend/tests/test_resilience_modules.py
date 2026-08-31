import pytest
from fastapi.testclient import TestClient
from backend.app.main import app
from backend.app.engine.nowcasting_engine import nowcasting_engine
from backend.app.engine.sluice_controller import sluice_controller
from backend.app.engine.mesh_warper import mesh_warper
from backend.app.engine.svi_engine import svi_engine

client = TestClient(app)

def test_radar_nowcasting_engine_and_endpoint():
    res = nowcasting_engine.extrapolate_radar_field(region="wayanad", lead_hours=1.5, base_rainfall_rate=160.0)
    assert "peak_qpn_rate_mm_h" in res
    assert res["peak_qpn_rate_mm_h"] > 0
    assert len(res["temporal_forecast_3h"]) == 13
    assert res["status"] == "OPERATIONAL_1HZ_STREAMING"

    # API Endpoint
    response = client.get("/api/v1/nowcasting/radar-extrapolation?region=minxiong&lead_hours=2.0")
    assert response.status_code == 200
    data = response.json()
    assert data["region"] == "minxiong"
    assert "reflectivity_max_dbz" in data

def test_sluice_actuation_controller_and_endpoint():
    # Automated test: depth >= 0.50m triggers actuation
    status_auto = sluice_controller.get_actuation_status(region="minxiong", current_step=18, bottleneck_water_depth_m=0.65)
    assert status_auto["overall_floodgate_status"] == "CRITICAL_HYDRAULIC_DISCHARGE"
    assert len(status_auto["facilities"]) >= 2
    first_fac = status_auto["facilities"][0]
    assert first_fac["is_actuating"] is True
    assert first_fac["gate_opening_pct"] == 85.0
    assert first_fac["pumps_active"] == 4

    # API Endpoint
    response = client.get("/api/v1/actuation/sluice-gates?region=wayanad&step=18&depth_m=0.55")
    assert response.status_code == 200
    data = response.json()
    assert len(data["facilities"]) >= 2

    # Override endpoint
    override_resp = client.post("/api/v1/actuation/override", json={
        "facility_id": "sanxing_sluice_01",
        "manual_override": True,
        "gate_open_pct": 100.0,
        "pumps_active": 4
    })
    assert override_resp.status_code == 200
    assert override_resp.json()["status"] == "OVERRIDE_UPDATED"

def test_mesh_warper_engine_and_endpoint():
    res = mesh_warper.generate_warped_dem_grid(region="minxiong", scour_depth_m=1.8, debris_accumulation_m=2.5)
    assert res["max_deposition_m"] > 0
    assert res["max_erosion_m"] < 0
    assert res["affected_mesh_cells"] > 0
    assert len(res["deformation_hotspots"]) == 2

    # API Endpoint
    response = client.post("/api/v1/simulation/warp-mesh?region=wayanad&scour_depth_m=1.2&debris_accumulation_m=2.0")
    assert response.status_code == 200
    data = response.json()
    assert "deformation_hotspots" in data
    assert data["region"] == "wayanad"

def test_svi_dispatch_engine_and_endpoint():
    plan = svi_engine.get_svi_dispatch_plan(region="minxiong")
    assert plan["total_vulnerable_residents"] > 0
    assert plan["total_evac_buses_required"] > 0
    assert len(plan["priority_dispatch_sectors"]) == 3
    assert plan["priority_dispatch_sectors"][0]["dispatch_priority"] == 1

    # API Endpoint
    response = client.get("/api/v1/evacuation/svi-dispatch?region=wayanad")
    assert response.status_code == 200
    data = response.json()
    assert "priority_dispatch_sectors" in data
    assert data["region"] == "wayanad"
