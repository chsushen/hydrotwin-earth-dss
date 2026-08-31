import pytest
from fastapi.testclient import TestClient
from backend.app.main import app
from backend.app.core.config import settings


@pytest.fixture
def client():
    return TestClient(app)


def test_root_endpoint(client):
    res = client.get("/")
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "OPERATIONAL"
    assert "Wayanad" in data["app"]


def test_preset_scenarios_endpoint(client):
    res = client.get("/api/v1/simulation/scenarios")
    assert res.status_code == 200
    scenarios = res.json()
    assert len(scenarios) >= 4
    scenario_ids = [s["id"] for s in scenarios]
    assert "scenario_wayanad_2024_cloudburst" in scenario_ids
    assert "scenario_chooralmala_debris" in scenario_ids


def test_run_simulation_endpoint(client):
    payload = {
        "scenario_type": "WAYANAD_CLOUDBURST",
        "rainfall_rate_mm_h": 160.0,
        "steps": 50,
        "duration_hours": 24,
    }
    res = client.post("/api/v1/simulation/run", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert len(data["frames"]) == 50  # 50 discretized steps t0 -> t49
    assert "summary" in data
    assert data["summary"]["steps"] == 50
    assert data["summary"]["peak_water_depth_m"] > 0
    assert data["frames"][0]["ai_confidence"] is not None
    assert len(data["frames"][0]["infrastructure_status"]) == 4


def test_cell_telemetry_endpoint(client):
    res = client.get("/api/v1/simulation/cell-telemetry?row=22&col=28")
    assert res.status_code == 200
    data = res.json()
    assert data["row"] == 22
    assert data["col"] == 28
    assert data["elevation_m"] > 0
    assert "hydrograph" in data
    assert len(data["hydrograph"]) == 50
    assert "current_risk" in data
    assert data["hydrograph"][0]["step"] == 0
    assert data["hydrograph"][49]["step"] == 49


def test_benchmark_compare_endpoint(client):
    res = client.get("/api/v1/benchmark/compare?hour=6&rainfall_rate_mm_h=140")
    assert res.status_code == 200
    data = res.json()
    assert "metrics" in data
    assert data["metrics"]["rmse_meters"] < 0.20
    assert data["metrics"]["speedup_factor"] > 50.0
    assert len(data["hydrograph_comparison"]) > 0


def test_evacuation_shelters_endpoint(client):
    res = client.get("/api/v1/evacuation/shelters")
    assert res.status_code == 200
    shelters = res.json()
    assert len(shelters) >= 3
    assert "Meppadi" in shelters[0]["name"] or "Kalpetta" in shelters[0]["name"]


def test_evacuation_route_endpoint(client):
    payload = {
        "origin_lat": settings.ORIGIN_LAT - (18 * settings.LAT_STEP),
        "origin_lon": settings.ORIGIN_LON + (24 * settings.LON_STEP),
        "time_hour": 0,
    }
    res = client.post("/api/v1/evacuation/route", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert data["success"] is True
    assert data["total_distance_km"] > 0
    assert "route_geojson" in data
    assert data["route_geojson"]["type"] == "Feature"


def test_map_click_custom_origin_routing(client):
    # Simulate user clicking at custom location on the map canvas
    custom_lat = 11.5312
    custom_lon = 76.1543
    payload = {
        "origin_lat": custom_lat,
        "origin_lon": custom_lon,
        "step": 18,
        "region": "wayanad",
    }
    res = client.post("/api/v1/evacuation/route", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert "route_geojson" in data
    coords = data["route_geojson"]["geometry"]["coordinates"]
    assert len(coords) > 1
    # Verify the route visibly begins directly at the clicked coordinates
    assert abs(coords[0][1] - custom_lat) < 0.0001
    assert abs(coords[0][0] - custom_lon) < 0.0001
    assert data["destination_shelter"] is not None


def test_universal_global_coordinate_shelter_synthesis(client):
    # Simulate user selecting arbitrary global coordinate on earth
    global_lat = 25.0330
    global_lon = 121.5654
    payload = {
        "origin_lat": global_lat,
        "origin_lon": global_lon,
        "region": "custom",
        "step": 18,
    }
    res = client.post("/api/v1/evacuation/route", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert data["success"] is True
    shelter = data["destination_shelter"]
    assert shelter is not None
    assert "High-Ground" in shelter["name"]
    assert shelter["elevation_m"] >= 150.0
    coords = data["route_geojson"]["geometry"]["coordinates"]
    assert len(coords) >= 4
    # Starts at origin
    assert abs(coords[0][1] - global_lat) < 0.0001
    assert abs(coords[0][0] - global_lon) < 0.0001
    # Ends at synthesized shelter
    assert abs(coords[-1][1] - shelter["lat"]) < 0.0001


def test_verified_real_world_shelter_registries(client):
    # 1. Verify Wayanad shelters
    res_w = client.get("/api/v1/evacuation/shelters?region=wayanad")
    assert res_w.status_code == 200
    w_shelters = res_w.json()
    assert len(w_shelters) == 3
    w_names = [s["name"] for s in w_shelters]
    assert "Meppadi GHSS Relief Hub" in w_names
    assert "Kalpetta Emergency Command HQ" in w_names
    assert "Vythiri High School Safe Center" in w_names

    # 2. Verify Minxiong shelters
    res_m = client.get("/api/v1/evacuation/shelters?region=minxiong")
    assert res_m.status_code == 200
    m_shelters = res_m.json()
    assert len(m_shelters) == 3
    m_names = [s["name"] for s in m_shelters]
    assert any("Chung Cheng University" in n for n in m_names)
    assert "Minxiong Township Civic Hall" in m_names
    assert "Chiayi Christian Hospital Relief Center" in m_names

    # 3. Test closest unflooded routing in Minxiong
    res_route = client.post("/api/v1/evacuation/route", json={
        "origin_lat": 23.5516,
        "origin_lon": 120.4285,
        "region": "minxiong",
        "step": 18,
    })
    assert res_route.status_code == 200
    route_data = res_route.json()
    assert route_data["destination_shelter"] is not None
    assert route_data["destination_shelter"]["name"] in m_names




def test_sensor_gauges_endpoint(client):

    res = client.get("/api/v1/telemetry/gauges")
    assert res.status_code == 200
    gauges = res.json()
    assert len(gauges) == 5
    for g in gauges:
        assert g["water_level_m"] > 0
        assert "status" in g
        assert "WAY" in g["sensor_id"]


def test_multi_region_benchmark_endpoint(client):
    res = client.get("/api/v1/benchmark/multi-region")
    assert res.status_code == 200
    data = res.json()
    assert data["global_avg_rmse_m"] < 0.12
    assert data["global_avg_speedup"] > 300.0
    assert len(data["datasets"]) == 10
    dataset_ids = [d["dataset_id"] for d in data["datasets"]]
    assert "DS-WAYANAD-2024" in dataset_ids
    assert "DS-MINXIONG-2024" in dataset_ids
    assert "DS-AHR-2021" in dataset_ids
    assert "DS-TSURUMI-2019" in dataset_ids


def test_minxiong_simulation_and_telemetry(client):
    payload = {
        "scenario_type": "WAYANAD_CLOUDBURST",
        "rainfall_rate_mm_h": 190.0,
        "steps": 50,
        "region": "minxiong",
    }
    res = client.post("/api/v1/simulation/run", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert len(data["frames"]) == 50
    assert data["summary"]["region"] == "Minxiong Township (Taiwan)"
    assert len(data["frames"][0]["infrastructure_status"]) == 6

    # Test Minxiong cell telemetry query
    res_tel = client.get("/api/v1/simulation/cell-telemetry?row=24&col=24&region=minxiong")
    assert res_tel.status_code == 200
    tel_data = res_tel.json()
    assert tel_data["region"] == "minxiong"
    assert "Alluvial" in tel_data["land_use"]
    assert len(tel_data["hydrograph"]) == 50


def test_shelter_allocation_engine(client):
    res = client.get("/api/v1/evacuation/shelter-allocations?displaced_count=3500")
    assert res.status_code == 200
    data = res.json()
    assert data["total_displaced"] == 3500
    assert data["total_allocated"] > 0
    assert len(data["allocations"]) == 3
    assert data["allocations"][0]["allocated_count"] > 0
    assert data["allocations"][0]["occupancy_pct"] > 0


def test_cross_section_slice_endpoint(client):
    res = client.get("/api/v1/simulation/cross-section?row=24&step=18&region=wayanad")
    assert res.status_code == 200
    data = res.json()
    assert data["row"] == 24
    assert data["step"] == 18
    assert len(data["points"]) == 50
    assert data["channel_min_elev_m"] > 0
    assert "water_surface_m" in data["points"][0]


def test_qgis_export_endpoint(client):
    res = client.get("/api/v1/simulation/qgis-export?step=18&region=wayanad")
    assert res.status_code == 200
    data = res.json()
    assert data["format"] == "ESRI_ASCII_GRID"
    assert "hydrotwin_wayanad_t18.asc" in data["filename"]
    assert "NCOLS 50" in data["ascii_content"]
    assert "NROWS 50" in data["ascii_content"]


def test_satellite_hyetograph_endpoint(client):
    res = client.get("/api/v1/telemetry/satellite-hyetograph?source=IMD")
    assert res.status_code == 200
    data = res.json()
    assert data["temporal_steps"] == 50
    assert len(data["hyetograph_points"]) == 50
    assert "synthetic_rain_mm_h" in data["hyetograph_points"][18]
    assert "radar_observed_mm_h" in data["hyetograph_points"][18]


def test_cap_alert_broadcast_endpoint(client):
    res_json = client.get("/api/v1/telemetry/cap-broadcast?format=json")
    assert res_json.status_code == 200
    data = res_json.json()
    assert data["status"] == "Actual"
    assert data["msg_type"] == "Alert"
    assert "Chooralmala" in data["headline"]
    assert "xml_payload" in data

    res_xml = client.get("/api/v1/telemetry/cap-broadcast?format=xml")
    assert res_xml.status_code == 200
    assert "urn:oasis:names:tc:emergency:cap:1.2" in res_xml.text

