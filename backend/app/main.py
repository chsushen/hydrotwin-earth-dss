from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .core.config import settings
from .api.api import api_router
from .api.endpoints.telemetry_ws import router as telemetry_ws_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    print(f"🌊 {settings.APP_NAME} v{settings.APP_VERSION} initialized successfully.")
    yield
    print(f"👋 Shutting down {settings.APP_NAME}.")


app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="Autonomous Flood Digital Twin & Emergency Decision Support System with 2D Hydrodynamics & Dynamic Routing.",
    lifespan=lifespan,
)

# Enable CORS for Vite frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount REST APIs and direct WebSocket route
app.include_router(api_router, prefix="/api/v1")
app.include_router(telemetry_ws_router)  # Provides /ws/telemetry directly at root


@app.get("/", tags=["System"])
async def root():
    return {
        "app": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "status": "OPERATIONAL",
        "docs_url": "/docs",
        "ws_telemetry_endpoint": "/ws/telemetry",
        "ws_live_stream_endpoint": "/ws/live-stream",
    }


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(
        "app.main:app",
        host=settings.HOST,
        port=settings.PORT,
        reload=settings.DEBUG,
    )
