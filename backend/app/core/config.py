from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    APP_NAME: str = "Wayanad Autonomous Flood & Flash-Flood Digital Twin"
    APP_VERSION: str = "2.5.0"
    DEBUG: bool = False

    # Server settings
    HOST: str = "0.0.0.0"
    PORT: int = 8000
    WS_BROADCAST_INTERVAL_SECONDS: float = 1.5

    # Wayanad, Kerala Geo-Reference Bounding Box
    ORIGIN_LAT: float = 11.5800  # North boundary
    ORIGIN_LON: float = 76.1000  # West boundary
    LAT_STEP: float = 0.0026     # ~280m grid resolution
    LON_STEP: float = 0.0024     # ~260m grid resolution
    CENTER_LAT: float = 11.5150
    CENTER_LON: float = 76.1600

    # Minxiong Township, Chiayi (Taiwan) Bounding Box
    MINXIONG_ORIGIN_LAT: float = 23.6000
    MINXIONG_ORIGIN_LON: float = 120.3800
    MINXIONG_LAT_STEP: float = 0.0020
    MINXIONG_LON_STEP: float = 0.0020
    MINXIONG_CENTER_LAT: float = 23.5516
    MINXIONG_CENTER_LON: float = 120.4285

    # Hydrodynamic Simulation Grid Parameters
    GRID_ROWS: int = 50
    GRID_COLS: int = 50
    SIMULATION_STEPS: int = 50
    CELL_SIZE_METERS: float = 30.0  # 30m resolution DEM
    TIME_STEP_SECONDS: float = 60.0  # 1 min numerical timestep
    MANNING_ROUGHNESS: float = 0.045  # Mountainous steep stream channel Manning 'n'
    INFILTRATION_RATE_MM_H: float = 3.5  # Saturated laterite soil infiltration

    # Dynamic Evacuation Routing Thresholds
    CRITICAL_WATER_DEPTH_METERS: float = 0.30  # 30cm vehicular wading limit
    CRITICAL_VELOCITY_MS: float = 1.8          # Rapid mountain torrent velocity limit

    # AI Safety & Uncertainty Guard Parameters
    MAX_ACCEPTABLE_UNCERTAINTY: float = 0.25   # Epistemic variance limit (sigma)
    MAX_PLAUSIBLE_VELOCITY_MS: float = 25.0    # Physical plausibility bound
    MONTE_CARLO_DROPOUT_SAMPLES: int = 5

    # Data Directories
    DATA_DIR: Path = Path(__file__).resolve().parent.parent.parent / "data"

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    def ensure_directories(self) -> None:
        self.DATA_DIR.mkdir(parents=True, exist_ok=True)


settings = Settings()
settings.ensure_directories()
