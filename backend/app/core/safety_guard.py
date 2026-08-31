import numpy as np
from typing import Any
from .config import settings


class AISafetyGuard:
    """
    AI Prediction Confidence & Safety Protection Guard.
    Monitors epistemic uncertainty (via Monte Carlo Dropout / ensemble variance),
    physical boundary constraints, and enforces deterministic hydrodynamic fallbacks.
    """

    def __init__(
        self,
        max_uncertainty: float = settings.MAX_ACCEPTABLE_UNCERTAINTY,
        max_velocity: float = settings.MAX_PLAUSIBLE_VELOCITY_MS,
    ):
        self.max_uncertainty = max_uncertainty
        self.max_velocity = max_velocity

    def evaluate_predictions(
        self,
        predictions_ensemble: list[np.ndarray],
        velocities: np.ndarray | None = None,
    ) -> dict[str, Any]:
        """
        Evaluates ensemble/MC-dropout predictions of depth grids:
        - Computes mean depth grid H_mean
        - Computes epistemic uncertainty grid (standard deviation sigma)
        - Checks for physical plausibility bounds
        - Returns safety decision: OPTIMAL, UNCERTAINTY_FLAGGED, or FAILSAFE_TRIGGERED
        """
        if not predictions_ensemble:
            return {
                "mean_depth": np.zeros((settings.GRID_ROWS, settings.GRID_COLS)),
                "uncertainty_sigma": 0.0,
                "confidence_score": 1.0,
                "status": "FAILSAFE_TRIGGERED",
                "fallback_active": True,
                "reason": "Empty prediction ensemble.",
            }

        stacked = np.stack(predictions_ensemble, axis=0)  # Shape: (N, R, C)
        mean_depth = np.mean(stacked, axis=0)
        std_depth = np.std(stacked, axis=0)

        # Max and mean epistemic uncertainty
        max_sigma = float(np.max(std_depth))
        mean_sigma = float(np.mean(std_depth))

        # Check Physical Plausibility Constraints
        has_nans = bool(np.isnan(mean_depth).any() or np.isinf(mean_depth).any())
        has_negatives = bool(np.any(mean_depth < -0.01))
        excessive_velocity = False
        if velocities is not None:
            excessive_velocity = bool(np.any(velocities > self.max_velocity))

        # Confidence score inversely proportional to epistemic uncertainty
        # Scaled between 0.0 and 1.0
        confidence_score = round(float(np.clip(1.0 - (mean_sigma * 3.0), 0.05, 0.99)), 3)

        fallback_active = False
        status = "OPTIMAL"
        reasons = []

        if has_nans:
            fallback_active = True
            status = "FAILSAFE_TRIGGERED"
            reasons.append("Numerical instability (NaN/Inf detected).")
        elif has_negatives:
            fallback_active = True
            status = "FAILSAFE_TRIGGERED"
            reasons.append("Negative water depth violation.")
        elif excessive_velocity:
            fallback_active = True
            status = "FAILSAFE_TRIGGERED"
            reasons.append(f"Unphysical flow velocity (> {self.max_velocity} m/s).")
        elif max_sigma > self.max_uncertainty:
            status = "UNCERTAINTY_FLAGGED"
            reasons.append(f"Epistemic uncertainty ({max_sigma:.3f}) exceeded threshold ({self.max_uncertainty}).")
            # If uncertainty is extreme (> 0.40), trigger hard fallback
            if max_sigma > 0.40:
                fallback_active = True
                status = "FAILSAFE_TRIGGERED"

        # Sanitize depth if fallback is not hard
        safe_depth = np.maximum(0.0, mean_depth)

        return {
            "mean_depth": safe_depth,
            "max_uncertainty_sigma": round(max_sigma, 4),
            "mean_uncertainty_sigma": round(mean_sigma, 4),
            "confidence_score": confidence_score,
            "status": status,
            "fallback_active": fallback_active,
            "reason": "; ".join(reasons) if reasons else "Predictions within verified physical tolerances.",
        }


safety_guard = AISafetyGuard()
