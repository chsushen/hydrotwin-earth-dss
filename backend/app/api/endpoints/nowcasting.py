from fastapi import APIRouter, Query, status
from ...engine.nowcasting_engine import nowcasting_engine

router = APIRouter()

@router.get("/radar-extrapolation", status_code=status.HTTP_200_OK)
async def get_radar_extrapolation(
    region: str = Query("wayanad", description="Region identifier"),
    lead_hours: float = Query(1.5, description="Nowcasting lead time in hours (0.25 to 3.0)"),
    rainfall_rate: float = Query(160.0, description="Base convective rainfall rate"),
):
    """
    Returns real-time quantitative precipitation nowcasting (QPN) advected field
    and 0-3h temporal extrapolation profile.
    """
    return nowcasting_engine.extrapolate_radar_field(
        region=region,
        lead_hours=lead_hours,
        base_rainfall_rate=rainfall_rate,
    )
