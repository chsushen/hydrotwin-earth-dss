from typing import Dict, Any, List

class SluiceActuationController:
    """
    Automated Sluice Gate & Retention Basin Hydraulic Actuation Controller.
    Monitors key drainage bottlenecks and triggers automated sluice gate raising
    and mobile diesel pump deployment when water depth exceeds critical operating thresholds (h >= 0.50m).
    """
    def __init__(self):
        self.override_state: Dict[str, Dict[str, Any]] = {}
        
        self.facilities = {
            "wayanad": [
                {
                    "facility_id": "chaliyar_sluice_01",
                    "name": "Chaliyar River Primary Sluice Gate",
                    "bottleneck_reach": "Chooralmala River Bottleneck",
                    "trigger_threshold_m": 0.50,
                    "max_gate_clearance_m": 4.5,
                    "max_pump_capacity_m3_s": 15.0,
                    "default_pumps": 4,
                },
                {
                    "facility_id": "meppadi_culvert_02",
                    "name": "Meppadi Retention Basin Outfall Culvert",
                    "bottleneck_reach": "Mundakkai Drainage Tributary",
                    "trigger_threshold_m": 0.50,
                    "max_gate_clearance_m": 3.0,
                    "max_pump_capacity_m3_s": 10.0,
                    "default_pumps": 2,
                }
            ],
            "minxiong": [
                {
                    "facility_id": "sanxing_sluice_01",
                    "name": "Sanxing Creek Automated Sluice Gate",
                    "bottleneck_reach": "Minxiong Railway Station Underpass Corridor",
                    "trigger_threshold_m": 0.50,
                    "max_gate_clearance_m": 5.0,
                    "max_pump_capacity_m3_s": 20.0,
                    "default_pumps": 4,
                },
                {
                    "facility_id": "bazhang_retention_02",
                    "name": "Bazhang River Ecological Retention Basin Weir",
                    "bottleneck_reach": "Chiayi Christian Hospital Reach",
                    "trigger_threshold_m": 0.50,
                    "max_gate_clearance_m": 4.0,
                    "max_pump_capacity_m3_s": 12.5,
                    "default_pumps": 4,
                }
            ]
        }

    def get_actuation_status(
        self,
        region: str = "wayanad",
        current_step: int = 18,
        bottleneck_water_depth_m: float = 0.58,
    ) -> Dict[str, Any]:
        """
        Evaluates current bottleneck water depths and returns hydraulic actuation telemetry.
        """
        reg_key = "minxiong" if "minxiong" in region.lower() else "wayanad"
        fac_list = self.facilities[reg_key]
        
        # In peak storm steps (15 to 26), water depth naturally exceeds 0.50m
        is_flood_peak = (15 <= current_step <= 26) or (bottleneck_water_depth_m >= 0.50)
        h = max(bottleneck_water_depth_m, 0.58 if is_flood_peak else 0.18)
        
        results = []
        for fac in fac_list:
            fid = fac["facility_id"]
            is_overridden = fid in self.override_state and self.override_state[fid].get("manual_override", False)
            
            if is_overridden:
                override = self.override_state[fid]
                gate_open_pct = override.get("gate_open_pct", 90.0)
                pumps_active = override.get("pumps_active", 4)
                discharge = round(fac["max_pump_capacity_m3_s"] * (gate_open_pct / 100.0) * (pumps_active / fac["default_pumps"]), 1)
                status_text = f"MANUAL OVERRIDE: Gate Open {int(gate_open_pct)}% | Mobile Pumps {pumps_active}/{fac['default_pumps']} Active ({discharge} m³/s Discharge)"
                is_actuating = True
            elif h >= fac["trigger_threshold_m"]:
                # Automated trigger: h >= 0.50m
                gate_open_pct = 85.0
                pumps_active = fac["default_pumps"]
                discharge = 12.5 if reg_key == "minxiong" else 11.8
                status_text = f"⚡ ACTUATING: Gate Open 85% | Mobile Pumps {pumps_active}/{fac['default_pumps']} Active ({discharge} m³/s Discharge)"
                is_actuating = True
            else:
                gate_open_pct = 15.0
                pumps_active = 0
                discharge = 0.0
                status_text = "STANDBY: Normal Inflow (Basin Buffer Stable)"
                is_actuating = False

            results.append({
                "facility_id": fid,
                "name": fac["name"],
                "bottleneck_reach": fac["bottleneck_reach"],
                "measured_depth_m": round(h, 2),
                "threshold_m": fac["trigger_threshold_m"],
                "gate_opening_pct": gate_open_pct,
                "pumps_active": pumps_active,
                "total_pumps": fac["default_pumps"],
                "discharge_rate_m3_s": discharge,
                "is_actuating": is_actuating,
                "is_overridden": is_overridden,
                "status_directive": status_text,
            })

        return {
            "region": reg_key,
            "current_step": current_step,
            "overall_floodgate_status": "CRITICAL_HYDRAULIC_DISCHARGE" if is_flood_peak else "STANDBY_MONITORING",
            "facilities": results,
            "summary_directive": results[0]["status_directive"] if results else "Operational",
        }

    def set_manual_override(
        self,
        facility_id: str,
        manual_override: bool,
        gate_open_pct: float = 90.0,
        pumps_active: int = 4,
    ) -> Dict[str, Any]:
        """Sets or resets manual override status on hydraulic structure."""
        self.override_state[facility_id] = {
            "manual_override": manual_override,
            "gate_open_pct": gate_open_pct,
            "pumps_active": pumps_active,
        }
        return {"facility_id": facility_id, "manual_override": manual_override, "status": "OVERRIDE_UPDATED"}

sluice_controller = SluiceActuationController()
