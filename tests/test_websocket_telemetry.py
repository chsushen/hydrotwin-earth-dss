"""Unit and integration tests for WebSocket telemetry and simulation endpoints."""

import json
import pytest
from fastapi.testclient import TestClient
from backend.app.main import app

client = TestClient(app)


def test_root_endpoint_contains_ws_links():
    res = client.get("/")
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "OPERATIONAL"
    assert "ws_live_stream_endpoint" in data
    assert "ws_telemetry_endpoint" in data


def test_websocket_live_stream_1hz_telemetry():
    """Verifies that /ws/live-stream accepts connections and emits gauge and gate telemetry."""
    with client.websocket_connect("/ws/live-stream") as ws:
        msg_text = ws.receive_text()
        data = json.loads(msg_text)

        assert data["event"] == "TELEMETRY_UPDATE"
        assert data["frequency_hz"] == 1.0
        assert "timestamp" in data
        assert "stations" in data
        assert len(data["stations"]) >= 5

        # Check gauge station schema
        station = data["stations"][0]
        assert "sensor_id" in station
        assert "water_level_m" in station
        assert "flood_stage_m" in station
        assert "status" in station

        # Check gate actuation status schema
        assert "gate_actuation" in data
        gate_data = data["gate_actuation"]
        assert "facilities" in gate_data


def test_websocket_telemetry_endpoint():
    """Verifies backward compatibility on /ws/telemetry."""
    with client.websocket_connect("/ws/telemetry") as ws:
        msg_text = ws.receive_text()
        data = json.loads(msg_text)
        assert data["event"] == "TELEMETRY_UPDATE"
        assert len(data["stations"]) >= 5


def test_rest_gauge_telemetry_endpoint():
    res = client.get("/api/v1/telemetry/gauges")
    assert res.status_code == 200
    stations = res.json()
    assert len(stations) == 5
    assert all("sensor_id" in s for s in stations)
