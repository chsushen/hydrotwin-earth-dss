from fastapi import APIRouter
from .endpoints.simulation import router as simulation_router
from .endpoints.evacuation import router as evacuation_router
from .endpoints.telemetry_ws import router as telemetry_router
from .endpoints.benchmark import router as benchmark_router
from .endpoints.nowcasting import router as nowcasting_router
from .endpoints.actuation import router as actuation_router

api_router = APIRouter()
api_router.include_router(simulation_router, prefix="/simulation", tags=["Hydrodynamic Simulation & PINN"])
api_router.include_router(evacuation_router, prefix="/evacuation", tags=["Dynamic Evacuation Routing"])
api_router.include_router(telemetry_router, prefix="/telemetry", tags=["Sensor Telemetry"])
api_router.include_router(benchmark_router, prefix="/benchmark", tags=["PINN vs HEC-RAS Benchmarking"])
api_router.include_router(nowcasting_router, prefix="/nowcasting", tags=["Radar Extrapolation & QPN"])
api_router.include_router(actuation_router, prefix="/actuation", tags=["Automated Sluice Gate & Hydraulic Actuation"])

