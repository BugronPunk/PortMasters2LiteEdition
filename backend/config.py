from __future__ import annotations

import os
import re
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
FRONTEND_DIR = BASE_DIR / "frontend"
DB_PATH = Path(os.environ.get("PM_DB_PATH", str(BASE_DIR / "portmasters.db")))

HOST = os.environ.get("HOST", "0.0.0.0")
PORT = int(os.environ.get("PORT", "8765"))

USERNAME_RE = re.compile(r"^[A-Za-z0-9_-]{3,20}$")
INVITE_EXPIRE_SECONDS = 45.0
REJECT_COOLDOWN_SECONDS = 20.0
RECONNECT_GRACE_SECONDS = 60.0
SESSION_TTL_DAYS = 30
MAX_ROUNDS = 8

CAPTAIN_UNLOCK_RANKS = {
    "fleet_commander": 1,
    "silk_guildmaster": 1,
    "shadow_corsair": 2,
    "harbor_oracle": 3,
    "imperial_envoy": 5,
    "grand_navigator": 7,
}
CAPTAIN_START_LOADOUTS = {
    "fleet_commander": (110, 1, 1),
    "silk_guildmaster": (85, 0, 1),
    "shadow_corsair": (135, 0, 1),
    "harbor_oracle": (95, 0, 1),
    "imperial_envoy": (105, 0, 1),
    "grand_navigator": (120, 1, 2),
}
SHIP_UNLOCK_RANKS = {
    "merchant_junk": 1,
    "swift_clipper": 2,
    "treasure_carrack": 4,
    "dragon_warship": 6,
}

RAW_GOODS = ("Hemp Cloth", "Silk", "Tea Leaves")
CRAFTED_GOODS = ("Hemp Garb", "Cloth Tunic", "Fine Brocade", "Scented Sachet")
PORTS = ("Quanzhou", "Guangzhou", "Ningbo", "Yangzhou", "Hangzhou")
ARTISAN_TYPES = ("weaver", "master", "sachet_maker")
AID_MAX_AMOUNT = 500
AID_REASONS = {
    "upkeep",
    "loan",
    "fortune",
    "market",
    "cargo",
    "whisper",
    "severance",
    "shipping",
    "upgrade",
    "cleanse",
}

RANK_THRESHOLDS = [0, 100, 240, 420, 650, 920, 1250, 1650]
PHASE_ORDER = [
    "sea_lane",
    "boon",
    "cargo",
    "artisans",
    "orders",
    "maintenance",
    "shipyard",
]
