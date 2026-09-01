"""Unit tests for Dijkstra evacuation routing with dynamic water depth edge pruning."""

import numpy as np
import pytest
from backend.app.core.config import settings
from backend.app.engine.dynamic_router import DynamicEvacuationRouter
from backend.app.models.schemas import EvacuationRequest


@pytest.fixture
def router():
    return DynamicEvacuationRouter()


def test_dry_network_evacuation_routing(router):
    """Verifies that an optimal evacuation path is found under dry network conditions."""
    H_dry = np.zeros((settings.GRID_ROWS, settings.GRID_COLS), dtype=np.float64)

    req = EvacuationRequest(
        origin_lat=settings.ORIGIN_LAT - (18 * settings.LAT_STEP),
        origin_lon=settings.ORIGIN_LON + (24 * settings.LON_STEP),
    )

    plan = router.compute_evacuation_route(req, H_dry)
    assert plan.success is True
    assert plan.destination_shelter is not None
    assert plan.total_distance_km > 0.0
    assert plan.estimated_time_minutes > 0.0
    assert plan.invalidated_edges_count == 0
    assert len(plan.path_waypoints) > 0


def test_flood_depth_edge_pruning_at_critical_depth(router):
    """
    Verifies dynamic Dijkstra edge pruning on the road graph when water depth h >= 0.30 m.
    Traversals must strictly avoid roads submerged by flood waters.
    """
    H_dry = np.zeros((settings.GRID_ROWS, settings.GRID_COLS), dtype=np.float64)
    req = EvacuationRequest(
        origin_lat=settings.ORIGIN_LAT - (18 * settings.LAT_STEP),
        origin_lon=settings.ORIGIN_LON + (24 * settings.LON_STEP),
    )
    dry_plan = router.compute_evacuation_route(req, H_dry)
    assert dry_plan.success is True

    # Inundate critical bridge corridor with 1.5m water (exceeding 0.30m threshold)
    H_flooded = np.zeros((settings.GRID_ROWS, settings.GRID_COLS), dtype=np.float64)
    H_flooded[24:28, 26:30] = 1.5

    flooded_plan = router.compute_evacuation_route(req, H_flooded)
    assert flooded_plan.invalidated_edges_count > 0
    if flooded_plan.success:
        for wp in flooded_plan.path_waypoints:
            assert wp.flood_depth_m < settings.CRITICAL_WATER_DEPTH_METERS


def test_taiwan_minxiong_evacuation_routing(router):
    """Verifies routing across the Minxiong alluvial basin network in Chiayi County, Taiwan."""
    H_dry = np.zeros((settings.GRID_ROWS, settings.GRID_COLS), dtype=np.float64)
    req = EvacuationRequest(
        origin_lat=23.5700,
        origin_lon=120.4500,
        region="minxiong",
    )

    plan = router.compute_evacuation_route(req, H_dry)
    assert plan.success is True
    assert "Minxiong" in plan.destination_shelter.name or "Chiayi" in plan.destination_shelter.name
    assert plan.total_distance_km > 0.0
