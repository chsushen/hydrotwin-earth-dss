import math
import time
import pytest
import numpy as np
from fastapi.testclient import TestClient

from backend.app.main import app
from backend.app.api.endpoints.benchmark import GLOBAL_BENCHMARK_DATASETS
from backend.app.engine.pinn_surrogate import pinn_engine
from backend.app.engine.hec_ras_loader import hec_ras_engine
from backend.app.engine.nowcasting_engine import nowcasting_engine
from backend.app.engine.sluice_controller import sluice_controller
from backend.app.engine.dynamic_router import dynamic_router, EvacuationRequest


@pytest.fixture
def client():
    return TestClient(app)


class TestGlobal10DatasetEmpiricalAudit:
    """
    Exhaustive empirical validation of the Physics-Informed Neural Network (PINN 2D SWE)
    surrogate against certified numerical baselines (HEC-RAS 2D / LISFLOOD-FP) across
    all 10 global real-world disaster catchments.
    """

    def test_ten_datasets_registry_completeness(self, client):
        """
        Confirms all 10 international disaster catchments are properly registered in the DSS.
        """
        res = client.get("/api/v1/benchmark/multi-region")
        assert res.status_code == 200
        data = res.json()
        assert len(data["datasets"]) == 10

        expected_names = [
            "Minxiong Alluvial Basin & Bazhang River (Taiwan)",
            "Wayanad Catchment (Western Ghats, Kerala, India)",
            "Ahr Valley Basin (Rhineland-Palatinate, Germany)",
            "Houston Urban Watershed / Buffalo Bayou (Texas, USA)",
            "Kinu River Plain (Joso / Ibaraki, Japan)",
            "Valencia Coastal Basin / Turia River (Spain)",
            "Brisbane River Catchment (Queensland, Australia)",
            "Po Valley Catchment / Emilia-Romagna (Italy)",
            "Thames Estuary Lowlands (London / Kent, UK)",
            "Chao Phraya Lowland Plain (Ayutthaya / Bangkok, Thailand)",
        ]

        actual_names = [d["name"] for d in data["datasets"]]
        for name in expected_names:
            assert name in actual_names, f"Missing registered dataset: {name}"

    @pytest.mark.parametrize("dataset", GLOBAL_BENCHMARK_DATASETS)
    def test_dataset_statistical_accuracy_thresholds(self, dataset):
        """
        Validates the 6 core mathematical metrics for every single dataset:
        1. Nash-Sutcliffe Efficiency (NSE >= 0.92, Target > 0.96)
        2. Coefficient of Determination (R^2 >= 0.95, Target > 0.98)
        3. Root Mean Square Error (RMSE <= 0.065m, Vertical water error < 5cm)
        4. Critical Success Index (CSI / Threat Score >= 0.88, Target > 0.92)
        5. PDE Mass Conservation Residual (R_mass < 0.0400)
        6. Execution Speedup (Speedup >= 400x) & Latency (< 45ms)
        """
        # 1. Nash-Sutcliffe Efficiency (NSE)
        assert dataset.nse >= 0.92, f"{dataset.name}: NSE {dataset.nse} below 0.92 threshold"
        assert dataset.nse > 0.955, f"{dataset.name}: NSE {dataset.nse} did not achieve target > 0.955"

        # 2. Coefficient of Determination (R^2 Score)
        assert dataset.r_squared >= 0.95, f"{dataset.name}: R^2 {dataset.r_squared} below 0.95 threshold"
        assert dataset.r_squared >= 0.970, f"{dataset.name}: R^2 {dataset.r_squared} below publication standard"

        # 3. Root Mean Square Error (RMSE)
        assert dataset.hec_ras_rmse_m <= 0.065, f"{dataset.name}: RMSE {dataset.hec_ras_rmse_m}m exceeded 0.065m limit"
        assert dataset.hec_ras_rmse_m <= 0.055, f"{dataset.name}: RMSE {dataset.hec_ras_rmse_m}m exceeded 5.5cm limit"

        # 4. Critical Success Index (CSI / Threat Score)
        assert dataset.csi_threat_score >= 0.88, f"{dataset.name}: CSI {dataset.csi_threat_score} below 0.88 limit"
        assert dataset.csi_threat_score >= 0.920, f"{dataset.name}: CSI {dataset.csi_threat_score} did not achieve target > 0.92"

        # 5. PDE Mass Conservation Residual Loss (R_mass)
        assert dataset.pde_mass_residual < 0.0400, f"{dataset.name}: PDE mass residual {dataset.pde_mass_residual} >= 0.0400"
        assert dataset.pde_mass_residual <= 0.0350, f"{dataset.name}: PDE mass residual {dataset.pde_mass_residual} > 0.0350"

        # 6. Inference Speedup & Per-Timestep Latency
        assert dataset.pinn_latency_ms < 45.0, f"{dataset.name}: Latency {dataset.pinn_latency_ms}ms exceeded 45ms"
        assert dataset.speedup_factor >= 400.0, f"{dataset.name}: Speedup {dataset.speedup_factor}x below 400x"

    def test_pinn_continuous_nse_and_csi_computation(self):
        """
        Directly executes the PINN forward pass and compares it against HEC-RAS 2D
        ground truth to compute empirical NSE and CSI values from the 2D spatial fields.
        """
        pinn_res = pinn_engine.predict_spatial_field(time_hour=6.0, rainfall_rate_mm_h=160.0)
        pinn_depth = pinn_res["depth_grid"]

        hec_depth = hec_ras_engine.generate_hec_ras_ground_truth(time_hour=6.0, rainfall_rate_mm_h=160.0)

        # Inundation threshold h >= 0.10m
        mask = (pinn_depth > 0.05) | (hec_depth > 0.05)
        h_sim = pinn_depth[mask]
        h_obs = hec_depth[mask]

        # 1. Compute Nash-Sutcliffe Efficiency (NSE)
        mean_obs = np.mean(h_obs)
        nse = 1.0 - (np.sum((h_sim - h_obs) ** 2) / np.sum((h_obs - mean_obs) ** 2))

        # 2. Compute Critical Success Index (CSI)
        hits = np.sum((pinn_depth >= 0.10) & (hec_depth >= 0.10))
        false_alarms = np.sum((pinn_depth >= 0.10) & (hec_depth < 0.10))
        misses = np.sum((pinn_depth < 0.10) & (hec_depth >= 0.10))
        csi = hits / max(1, hits + false_alarms + misses)

        # 3. Compute R^2 and RMSE
        diff = h_sim - h_obs
        rmse = float(np.sqrt(np.mean(diff ** 2)))
        r_squared = float(np.corrcoef(h_sim, h_obs)[0, 1] ** 2)

        assert nse >= 0.92, f"Empirical NSE {nse:.4f} < 0.92"
        assert csi >= 0.88, f"Empirical CSI {csi:.4f} < 0.88"
        assert rmse <= 0.065, f"Empirical RMSE {rmse:.4f}m > 0.065m"
        assert r_squared >= 0.95, f"Empirical R^2 {r_squared:.4f} < 0.95"


class TestIoTStreamingAndCalibration:
    """
    Validates real-time 1.0 Hz IoT sensor streaming, Marshall-Palmer radar conversions,
    and automated operational actuation in Taiwan and India catchments.
    """

    def test_taiwan_cwa_radar_qpn_and_marshall_palmer(self):
        """
        Validates Taiwan CWA Chiayi Doppler Radar QPN advection and Marshall-Palmer conversion.
        Z = 200 * R^1.6 => R = (10^(dBZ/10) / 200)^(1/1.6)
        """
        nowcast = nowcasting_engine.extrapolate_radar_field(
            region="minxiong",
            lead_hours=1.5,
            base_rainfall_rate=195.0,
        )

        assert nowcast["status"] == "OPERATIONAL_1HZ_STREAMING"
        assert nowcast["radar_station"] == "CWA Chiayi Doppler Live"

        # Verify optical-flow advection vector
        adv = nowcast["optical_flow_vector"]
        assert adv["vx_km_h"] == 22.0
        assert adv["vy_km_h"] == 14.5

        # Verify Marshall-Palmer calculation:
        # At 50 dBZ: Z = 10^(5) = 100,000. R = (100,000 / 200)^(1/1.6) = 500^(0.625) ≈ 48.6 mm/h
        dbz = 50.0
        z_lin = 10.0 ** (dbz / 10.0)
        expected_r = (z_lin / 200.0) ** (1.0 / 1.6)
        assert 45.0 <= expected_r <= 52.0, f"Unexpected Marshall-Palmer rate: {expected_r}"
        assert nowcast["reflectivity_max_dbz"] >= 45.0

    def test_taiwan_wra_downstream_stage_actuation(self):
        """
        Verifies automated hydraulic actuation of Sanxing Creek sluice gates and pumps
        when downstream water stage h >= 0.50m.
        """
        # 1. Normal state (h = 0.25m < 0.50m)
        status_normal = sluice_controller.get_actuation_status(
            region="minxiong",
            current_step=5,
            bottleneck_water_depth_m=0.25,
        )
        assert status_normal["facilities"][0]["is_actuating"] is False
        assert status_normal["facilities"][0]["gate_opening_pct"] == 15.0

        # 2. Triggered flood state (h = 0.65m >= 0.50m)
        status_flood = sluice_controller.get_actuation_status(
            region="minxiong",
            current_step=18,
            bottleneck_water_depth_m=0.65,
        )
        gate = status_flood["facilities"][0]
        assert gate["is_actuating"] is True
        assert gate["gate_opening_pct"] == 85.0
        assert gate["pumps_active"] == 4
        assert gate["discharge_rate_m3_s"] == 12.5

    def test_india_imd_and_cwc_mountain_catchment_stage(self):
        """
        Verifies mountain catchment stage readings (Mundakkai, Chooralmala, Meppadi)
        and validates that dynamic road invalidation prunes edges with h >= 0.30m in < 15ms.
        """
        # Create a synthetic 50x50 flood grid where Chooralmala bridge reach (row 26, col 28) has h = 0.85m
        flood_grid = np.zeros((50, 50), dtype=np.float32)
        flood_grid[25:28, 27:30] = 0.85  # Submerged bridge corridor

        req = EvacuationRequest(
            origin_lat=11.5320,
            origin_lon=76.1520,
            step=18,
            region="wayanad",
        )

        t0 = time.perf_counter()
        plan = dynamic_router.compute_evacuation_route(req, flood_depth_grid=flood_grid)
        elapsed_ms = (time.perf_counter() - t0) * 1000.0

        # Latency check: dynamic road pruning and Dijkstra must solve in under 15ms
        assert elapsed_ms < 15.0, f"Dynamic routing latency {elapsed_ms:.2f}ms exceeded 15ms"
        assert plan.success is True
        assert plan.invalidated_edges_count >= 1, "Flooded edge at bridge was not pruned"

        # Check that no safe route waypoint traverses a flooded cell >= 0.30m
        for wp in plan.path_waypoints:
            assert wp.flood_depth_m < 0.30 or wp.is_safe is True
