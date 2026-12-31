from __future__ import annotations

import os
import re
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
FRONTEND_DIR = BASE_DIR / "frontend"
DB_PATH = Path(os.environ.get("PM_DB_PATH", str(BASE_DIR / "portmasters.db")))

HOST = os.environ.get("HOST", "0.0.0.0")
PORT = int(os.environ.get("PORT", "8765"))
MAX_MESSAGE_BYTES = 262_144

USERNAME_RE = re.compile(r"[A-Za-z0-9_-]{3,20}")
SESSION_TTL_DAYS = 30

INVITE_EXPIRE_SECONDS = 45
REJECT_COOLDOWN_SECONDS = 20
ROOM_GRACE_SECONDS = 8
RECONNECT_GRACE_SECONDS = 60

CHAT_HISTORY = 50
CHAT_MAX_LENGTH = 240
CHAT_BURST = 5
CHAT_BURST_SECONDS = 4

MAX_PLAYERS = 5
MAX_ROUNDS = 8
MAX_SCORE = 50_000
MAX_GOLD = 100_000
MAX_RELICS = 20
MAX_SHIP_LEVEL = 3
MAX_XP = 10_000_000
MAX_RECORD_ID = 2**31 - 1

DEFAULT_CAPTAIN = "fleet_commander"
DEFAULT_SHIP = "merchant_junk"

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
PORT_ORDERS = 5
MAX_SWAP_CARDS = 2
AID_MAX_AMOUNT = 500
AID_REASONS = (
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
)

ACHIEVEMENTS = (
    "first_win",
    "tycoon_300",
    "rich_250",
    "relic_3",
    "full_rig",
    "artisan_guild",
)
LEGEND_RENOWN = 300
GOLDEN_FLEET_GOLD = 250
RANK_THRESHOLDS = (0, 100, 240, 420, 650, 920, 1250, 1650)
XP_PER_EXTRA_RANK = 450
OUTCOME_XP = {"won": 95, "draw": 65, "lost": 45, "bankrupt": 20, "left": 0}
PHASE_ORDER = (
    "sea_lane",
    "boon",
    "cargo",
    "artisans",
    "orders",
    "maintenance",
    "shipyard",
)
