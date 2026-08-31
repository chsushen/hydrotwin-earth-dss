from typing import Dict, Any, List

class SVIEngine:
    """
    Multimodal Social Vulnerability Index (SVI) & Priority Evacuation Dispatch Engine.
    Evaluates demographic vulnerability, mobility impairments, elderly density,
    and institutional dependencies (care homes, hospitals) to dynamically allocate
    evacuation rescue buses and prioritize high-risk communities.
    """
    def __init__(self):
        self.sectors = {
            "wayanad": [
                {
                    "sector_id": "sec_w_01",
                    "sector_name": "Chooralmala Tea Plantation Colony",
                    "lat": 11.5340,
                    "lon": 76.1510,
                    "svi_score": 0.88,
                    "svi_tier": "CRITICAL_SVI",
                    "elderly_pct": 28.5,
                    "mobility_impaired_count": 115,
                    "institutional_assets": ["Chooralmala Primary Care Clinic", "Anganwadi Center 4"],
                    "required_evac_buses": 6,
                    "dispatch_priority": 1,
                    "time_to_cutoff_min": 25,
                },
                {
                    "sector_id": "sec_w_02",
                    "sector_name": "Mundakkai Terrace Village",
                    "lat": 11.5410,
                    "lon": 76.1430,
                    "svi_score": 0.82,
                    "svi_tier": "HIGH_SVI",
                    "elderly_pct": 24.0,
                    "mobility_impaired_count": 82,
                    "institutional_assets": ["Mundakkai Community Creche"],
                    "required_evac_buses": 4,
                    "dispatch_priority": 2,
                    "time_to_cutoff_min": 40,
                },
                {
                    "sector_id": "sec_w_03",
                    "sector_name": "Attamala Hillside Enclave",
                    "lat": 11.5310,
                    "lon": 76.1550,
                    "svi_score": 0.65,
                    "svi_tier": "MODERATE_SVI",
                    "elderly_pct": 18.2,
                    "mobility_impaired_count": 45,
                    "institutional_assets": [],
                    "required_evac_buses": 2,
                    "dispatch_priority": 3,
                    "time_to_cutoff_min": 65,
                }
            ],
            "minxiong": [
                {
                    "sector_id": "sec_m_01",
                    "sector_name": "Minxiong Downtown Elderly Community (Railway East)",
                    "lat": 23.5520,
                    "lon": 20.4310,
                    "svi_score": 0.89,
                    "svi_tier": "CRITICAL_SVI",
                    "elderly_pct": 32.4,
                    "mobility_impaired_count": 142,
                    "institutional_assets": ["Minxiong Senior Daycare Center", "Township Clinic"],
                    "required_evac_buses": 8,
                    "dispatch_priority": 1,
                    "time_to_cutoff_min": 20,
                },
                {
                    "sector_id": "sec_m_02",
                    "sector_name": "Sanxing Creek Alluvial Lowland Residential",
                    "lat": 23.5580,
                    "lon": 120.4450,
                    "svi_score": 0.79,
                    "svi_tier": "HIGH_SVI",
                    "elderly_pct": 22.8,
                    "mobility_impaired_count": 78,
                    "institutional_assets": ["Sanxing Elementary Kindergarten"],
                    "required_evac_buses": 4,
                    "dispatch_priority": 2,
                    "time_to_cutoff_min": 35,
                },
                {
                    "sector_id": "sec_m_03",
                    "sector_name": "Chiayi Christian Hospital Surrounding Neighborhood",
                    "lat": 23.5540,
                    "lon": 120.4340,
                    "svi_score": 0.74,
                    "svi_tier": "HIGH_SVI",
                    "elderly_pct": 26.1,
                    "mobility_impaired_count": 96,
                    "institutional_assets": ["Dialysis & Assisted Living Center"],
                    "required_evac_buses": 5,
                    "dispatch_priority": 3,
                    "time_to_cutoff_min": 50,
                }
            ]
        }

    def get_svi_dispatch_plan(self, region: str = "wayanad") -> Dict[str, Any]:
        """Calculates prioritized evacuation vehicle dispatch based on multimodal SVI scores."""
        reg_key = "minxiong" if "minxiong" in region.lower() else "wayanad"
        sec_list = sorted(self.sectors[reg_key], key=lambda x: x["dispatch_priority"])
        
        total_buses = sum(s["required_evac_buses"] for s in sec_list)
        total_vulnerable = sum(s["mobility_impaired_count"] for s in sec_list)
        
        return {
            "region": reg_key,
            "total_vulnerable_residents": total_vulnerable,
            "total_evac_buses_required": total_buses,
            "priority_dispatch_sectors": sec_list,
            "top_priority_sector": sec_list[0]["sector_name"],
            "svi_dispatch_status": "DISPATCH_COMMISSIONED_TIER_1",
            "message": f"Rescue dispatch prioritized to {sec_list[0]['sector_name']} (SVI {sec_list[0]['svi_score']}) with {sec_list[0]['required_evac_buses']} dedicated transport vehicles."
        }

svi_engine = SVIEngine()
