from __future__ import annotations

import math


def bend_allowance_mm(angle_deg: float, radius_mm: float, thickness_mm: float, k_factor: float) -> float:
    angle_rad = math.radians(angle_deg)
    return angle_rad * (radius_mm + k_factor * thickness_mm)


def bend_setback_mm(angle_deg: float, radius_mm: float, thickness_mm: float, k_factor: float) -> float:
    allowance = bend_allowance_mm(angle_deg, radius_mm, thickness_mm, k_factor)
    return allowance - thickness_mm * math.tan(angle_deg / 2.0 * math.pi / 180.0)
