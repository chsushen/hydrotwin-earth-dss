import numpy as np
from fastapi import APIRouter, HTTPException, status
from ...core.config import settings
from ...engine.hydrodynamic_sim import hydro_engine
from ...engine.dynamic_router import dynamic_router
from ...engine.pinn_surrogate import pinn_engine
from ...engine.svi_engine import svi_engine
from ...models.schemas import EvacuationPlan, EvacuationRequest, ShelterInfo, ShelterAllocationResponse


router = APIRouter()


@router.post(
    "/route",
    response_model=EvacuationPlan,
    status_code=status.HTTP_200_OK,
)
async def compute_evacuation_path(request: EvacuationRequest) -> EvacuationPlan:
    """
    Dynamically prunes Wayanad road graph edges where PINN predicted water depth > 0.3m
    at current simulation step and calculates optimal safe routes to designated emergency relief camps.
    """
    try:
        # Check if specific simulation step is requested
        if request.step is not None:
            step_idx = max(0, min(settings.SIMULATION_STEPS - 1, request.step))
            if hasattr(hydro_engine, "_cached_depths_by_region") and request.region in hydro_engine._cached_depths_by_region:
                H = hydro_engine._cached_depths_by_region[request.region][step_idx]
            else:
                rain = 0.0 if step_idx == 0 else 140.0
                pinn_res = pinn_engine.predict_spatial_field_step(
                    step_index=step_idx,
                    total_steps=settings.SIMULATION_STEPS,
                    rainfall_rate_mm_h=rain,
                )
                H = pinn_res["depth_grid"]
        else:
            # Predict spatial depth field via hourly PINN surrogate model
            rain = 0.0 if request.time_hour == 0 else 140.0
            pinn_res = pinn_engine.predict_spatial_field(
                time_hour=float(request.time_hour),
                rainfall_rate_mm_h=rain,
            )
            H = pinn_res["depth_grid"]

        plan = dynamic_router.compute_evacuation_route(request, H)
        return plan
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Evacuation Routing Error: {str(e)}",
        )


@router.get(
    "/shelters",
    response_model=list[ShelterInfo],
    status_code=status.HTTP_200_OK,
)
async def get_emergency_shelters(region: str = "wayanad") -> list[ShelterInfo]:
    """Returns current status, elevation, and occupancy of designated relief camps for region."""
    return dynamic_router.get_shelters_for_region(region)



@router.get(
    "/shelter-allocations",
    response_model=ShelterAllocationResponse,
    status_code=status.HTTP_200_OK,
)
async def get_shelter_allocations(displaced_count: int = 3500) -> ShelterAllocationResponse:
    """
    Multi-Destination Evacuation & Shelter Allocation Engine.
    Evaluates remaining capacities across district shelters and generates an optimal distribution plan.
    """
    return dynamic_router.compute_multi_shelter_allocation(displaced_count=displaced_count)


@router.get("/svi-dispatch", status_code=status.HTTP_200_OK)
async def get_svi_evacuation_dispatch(region: str = "wayanad"):
    """
    Multimodal Social Vulnerability Index (SVI) & Priority Evacuation Dispatch.
    Prioritizes rescue transport to elderly and mobility-impaired clusters.
    """
    try:
        return svi_engine.get_svi_dispatch_plan(region=region)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"SVI Dispatch Error: {str(e)}",
        )


