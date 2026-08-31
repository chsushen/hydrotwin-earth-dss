from fastapi import APIRouter, Query, Body, status
from ...engine.sluice_controller import sluice_controller
from pydantic import BaseModel

router = APIRouter()

class SluiceOverrideRequest(BaseModel):
    facility_id: str
    manual_override: bool
    gate_open_pct: float = 90.0
    pumps_active: int = 4

@router.get("/sluice-gates", status_code=status.HTTP_200_OK)
async def get_sluice_gate_telemetry(
    region: str = Query("wayanad", description="Region identifier"),
    step: int = Query(18, description="Current simulation timestep"),
    depth_m: float = Query(0.58, description="Measured water depth at bottleneck reach"),
):
    """
    Returns automated floodgate, weir, and retention basin actuation telemetry.
    """
    return sluice_controller.get_actuation_status(
        region=region,
        current_step=step,
        bottleneck_water_depth_m=depth_m,
    )

@router.post("/override", status_code=status.HTTP_200_OK)
async def set_sluice_gate_override(request: SluiceOverrideRequest):
    """
    Manually overrides automated floodgate aperture and active pump staging.
    """
    return sluice_controller.set_manual_override(
        facility_id=request.facility_id,
        manual_override=request.manual_override,
        gate_open_pct=request.gate_open_pct,
        pumps_active=request.pumps_active,
    )
