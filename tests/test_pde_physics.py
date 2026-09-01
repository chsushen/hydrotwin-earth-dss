"""Unit tests for Saint-Venant Shallow Water Equations and PINN mass conservation."""

import numpy as np
import pytest
from backend.app.core.config import settings
from backend.app.engine.hydrodynamic_sim import HydrodynamicSimulationEngine
from backend.app.engine.pinn_surrogate import pinn_engine
from backend.app.models.schemas import ScenarioType, SimulationRequest


def test_mass_conservation_cellular_diffusion():
    """
    Verifies that the 2D hydrodynamic diffusion engine strictly conserves fluid volume:
    Total volume change dV must match net precipitation inflow minus infiltration.
    """
    engine = HydrodynamicSimulationEngine(rows=25, cols=25, cell_size=30.0)
    H = np.zeros((25, 25), dtype=np.float64)

    req = SimulationRequest(
        scenario_type=ScenarioType.EXTREME_MONSOON,
        rainfall_rate_mm_h=60.0,
        duration_hours=1,
    )

    initial_vol = np.sum(H) * engine.cell_area

    # Step 10 iterations
    for _ in range(10):
        H = engine._step_hydrodynamics(H, req, 1)

    final_vol = np.sum(H) * engine.cell_area

    # Expected net rain input over 10 steps of 60s
    dt_total = 600.0  # seconds
    effective_rain_rate_m_s = max(0.0, (60.0 - settings.INFILTRATION_RATE_MM_H) / 1000.0) / 3600.0
    expected_added_vol = effective_rain_rate_m_s * dt_total * (25 * 25 * engine.cell_area)

    relative_error = abs((final_vol - initial_vol) - expected_added_vol) / expected_added_vol
    assert relative_error < 0.05  # Within 5% numerical tolerance


def test_saint_venant_pde_continuity_residual_bounds():
    """
    Evaluates the continuous 2D Saint-Venant mass continuity PDE residual:
    R_mass = dH/dt + d(hu)/dx + d(hv)/dy - (R - I)
    Asserts that the continuity residual error across wet cells is strictly bounded.
    """
    pinn_res = pinn_engine.predict_spatial_field(time_hour=4.0, rainfall_rate_mm_h=140.0)
    H = pinn_res["depth_grid"]
    U = np.gradient(H, axis=1) * 1.15
    V = np.gradient(H, axis=0) * 1.15

    residual = pinn_engine.compute_pde_mass_residual(H, U, V, rainfall_mm_h=140.0)
    assert residual < 0.25
    assert residual >= 0.0


def test_pinn_flow_velocity_hydrodynamic_bounds():
    """Verifies that PINN predicted flow velocities respect physical bounds."""
    res = pinn_engine.predict_spatial_field(time_hour=6.0, rainfall_rate_mm_h=180.0)
    vel_grid = res["velocity_grid"]

    assert np.all(vel_grid >= 0.0)
    assert np.all(vel_grid <= settings.MAX_PLAUSIBLE_VELOCITY_MS)
    assert res["inference_latency_ms"] < 80.0
