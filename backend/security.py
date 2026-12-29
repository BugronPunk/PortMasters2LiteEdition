from __future__ import annotations

import hashlib
import hmac
from bisect import bisect_right
from typing import Any

from .config import RANK_THRESHOLDS, XP_PER_EXTRA_RANK


def compute_rank(total_xp: int) -> int:
    extra_xp = max(0, total_xp - RANK_THRESHOLDS[-1])
    return bisect_right(RANK_THRESHOLDS, total_xp) + extra_xp // XP_PER_EXTRA_RANK


def hash_password(password: str, salt_hex: str) -> str:
    return hashlib.scrypt(
        password.encode(),
        salt=bytes.fromhex(salt_hex),
        n=16384,
        r=8,
        p=1,
        dklen=32,
    ).hex()


def verify_password(password: str, salt_hex: str, expected_hex: str) -> bool:
    return hmac.compare_digest(hash_password(password, salt_hex), expected_hex)


def safe_int(val: Any, default: int, lo: int, hi: int) -> int:
    try:
        n = int(val)
    except (TypeError, ValueError, OverflowError):
        return default
    return max(lo, min(hi, n))


def safe_str(val: Any, max_len: int = 64) -> str:
    return val.strip()[:max_len] if isinstance(val, str) else ""


def pick_unlocked(
    val: Any, unlock_ranks: dict[str, int], rank: int, default: str
) -> str:
    choice = safe_str(val)
    unlocked = choice in unlock_ranks and unlock_ranks[choice] <= rank
    return choice if unlocked else default
