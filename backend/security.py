from __future__ import annotations

import hashlib
import hmac
import secrets
from datetime import datetime, timezone
from typing import Any

from .config import CAPTAIN_UNLOCK_RANKS, RANK_THRESHOLDS, SHIP_UNLOCK_RANKS


def utc_now_iso() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def compute_rank(total_xp: int) -> int:
    rank = 1
    for i in range(1, len(RANK_THRESHOLDS)):
        if total_xp >= RANK_THRESHOLDS[i]:
            rank = i + 1
    if total_xp >= RANK_THRESHOLDS[-1]:
        rank = len(RANK_THRESHOLDS) + (total_xp - RANK_THRESHOLDS[-1]) // 450
    return rank


def hash_password(password: str, salt_hex: str | None = None) -> tuple[str, str]:
    salt = bytes.fromhex(salt_hex) if salt_hex else secrets.token_bytes(16)
    digest = hashlib.scrypt(
        password.encode("utf-8"),
        salt=salt,
        n=16384,
        r=8,
        p=1,
        dklen=32,
    )
    return salt.hex(), digest.hex()


def verify_password(password: str, salt_hex: str, expected_hex: str) -> bool:
    try:
        _, computed = hash_password(password, salt_hex)
        return hmac.compare_digest(computed, expected_hex)
    except Exception:
        return False


def safe_int(
    val: Any, default: int = 0, lo: int = -1_000_000, hi: int = 1_000_000
) -> int:
    try:
        n = int(val)
    except (TypeError, ValueError):
        return default
    return max(lo, min(hi, n))


def safe_str(val: Any, default: str = "", max_len: int = 64) -> str:
    if not isinstance(val, str):
        return default
    return val.strip()[:max_len]


def valid_captain(
    val: Any, default: str = "fleet_commander", rank: int | None = None
) -> str:
    candidate = safe_str(val, default, 32)
    if candidate not in CAPTAIN_UNLOCK_RANKS:
        return default
    if rank is not None and CAPTAIN_UNLOCK_RANKS[candidate] > rank:
        return default
    return candidate


def valid_ship(
    val: Any, default: str = "merchant_junk", rank: int | None = None
) -> str:
    candidate = safe_str(val, default, 32)
    if candidate not in SHIP_UNLOCK_RANKS:
        return default
    if rank is not None and SHIP_UNLOCK_RANKS[candidate] > rank:
        return default
    return candidate


def plural_seconds(n: int) -> str:
    return f"{n} second" if n == 1 else f"{n} seconds"
