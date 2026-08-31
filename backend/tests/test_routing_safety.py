import numpy as np
import pytest
from backend.app.core.config import settings
from backend.app.engine.dynamic_router import dynamic_router
from backend.app.models.schemas import EvacuationRequest


def test_dry_network_wayanad_routing():
    """Asserts that on dry ground, evacuees can navigate from Mundakkai to Meppadi Relief Hub."""
    H_dry = np.zeros((settings.GRID_ROWS, settings.GRID_COLS), dtype=np.float64)

    req = EvacuationRequest(
        origin_lat=settings.ORIGIN_LAT - (18 * settings.LAT_STEP),  # Mundakkai Town
        origin_lon=settings.ORIGIN_LON + (24 * settings.LON_STEP),
    )

    plan = dynamic_router.compute_evacuation_route(req, H_dry)
    assert plan.success is True
    assert plan.destination_shelter is not None
    assert plan.total_distance_km > 0.0
    assert plan.invalidated_edges_count == 0
    assert "Meppadi" in plan.destination_shelter.name or "Kalpetta" in plan.destination_shelter.name


def test_flooded_bridge_zero_traversal_safety():
    """
    Submerges Chooralmala Bridge with 1.5m of floodwater.
    Asserts:
    1. The flooded bridge segment is strictly invalidated (pruned).
    2. Any computed evacuation trajectory contains ZERO waypoints with depth >= 0.3m.
    """
    H_flooded = np.zeros((settings.GRID_ROWS, settings.GRID_COLS), dtype=np.float64)
    # Flood Chooralmala Bridge grid neighborhood (r=24 to 28, c=26 to 30)
    H_flooded[24:29, 26:31] = 1.6

    req = EvacuationRequest(
        origin_lat=settings.ORIGIN_LAT - (18 * settings.LAT_STEP),  # Mundakkai
        origin_lon=settings.ORIGIN_LON + (24 * settings.LON_STEP),
    )

    plan = dynamic_router.compute_evacuation_route(req, H_flooded)
    # Bridge edges must be recognized as impassable
    assert plan.invalidated_edges_count > 0

    if plan.success:
        # Check all waypoints
        for wp in plan.path_waypoints:
            assert (
                wp.flood_depth_m < settings.CRITICAL_WATER_DEPTH_METERS
            ), f"Safety violation! Route traversed flooded waypoint with depth {wp.flood_depth_m}m"
            assert wp.is_safe is True
    else:
        # If cut off, advisory must warn of bridge overtopping
        assert "overtopped" in plan.message or "isolated" in plan.message.lower()
