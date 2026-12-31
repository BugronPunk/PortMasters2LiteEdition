from __future__ import annotations

import asyncio
import math
import time
from collections.abc import Callable
from dataclasses import dataclass, field
from typing import Any

from .config import PHASE_ORDER


class Countdown:
    def __init__(
        self, seconds: int, on_expire: Callable[[Any], None], target: Any
    ) -> None:
        self.ends_at = time.monotonic() + seconds
        self.handle = asyncio.get_running_loop().call_later(seconds, on_expire, target)

    def cancel(self) -> None:
        self.handle.cancel()

    @property
    def seconds_left(self) -> int:
        return max(0, math.ceil(self.ends_at - time.monotonic()))


@dataclass
class ClientSession:
    ws: Any
    user_id: int | None = None
    username: str = ""
    token: str = ""
    rank: int = 1
    chat_times: list[float] = field(default_factory=list)


@dataclass
class Seat:
    user_id: int
    username: str
    captain_id: str
    ship_id: str
    ready: bool = False
    grace_timer: Countdown | None = None

    def start_grace(self, seconds: int, on_expire: Callable[[int], None]) -> None:
        self.stop_grace()
        self.grace_timer = Countdown(seconds, on_expire, self.user_id)

    def stop_grace(self) -> None:
        if self.grace_timer:
            self.grace_timer.cancel()
        self.grace_timer = None


@dataclass
class MatchPlayer(Seat):
    score: int = 0
    gold: int = 0
    relics_count: int = 0
    ship_level: int = 0
    rounds_cleared: int = 0
    status: str = "active"
    snapshot: dict[str, Any] | None = None


@dataclass
class Room:
    id: str
    name: str
    max_players: int
    mode: str
    members: dict[int, Seat] = field(default_factory=dict)
    chat: list[dict[str, Any]] = field(default_factory=list)

    @property
    def host(self) -> Seat:
        return next(iter(self.members.values()))

    @property
    def is_full(self) -> bool:
        return len(self.members) >= self.max_players


@dataclass
class Invite:
    id: str
    sender: Seat
    target_id: int
    target_name: str
    room: Room | None
    expire_timer: Countdown


@dataclass
class AidRequest:
    id: str
    user_id: int
    username: str
    amount: int
    reason: str
    status: str = "open"
    helper_name: str | None = None


@dataclass
class Loan:
    id: str
    lender_id: int
    lender_name: str
    borrower_id: int
    borrower_name: str
    amount: int


@dataclass
class GoldTransfer:
    seq: int
    kind: str
    from_id: int
    from_name: str
    to_id: int
    to_name: str
    amount: int


@dataclass
class OrderTrade:
    id: str
    round: int
    user_id: int
    username: str
    cards: list[dict[str, Any]]
    status: str = "open"
    answers: list[dict[str, Any]] = field(default_factory=list)
    partner: dict[str, Any] | None = None


@dataclass
class Match:
    id: str
    mode: str
    name: str
    host_name: str
    chat: list[dict[str, Any]]
    round: int = 1
    phase: str = PHASE_ORDER[0]
    players: dict[int, MatchPlayer] = field(default_factory=dict)
    aid: list[AidRequest] = field(default_factory=list)
    loans: list[Loan] = field(default_factory=list)
    transfers: list[GoldTransfer] = field(default_factory=list)
    trades: list[OrderTrade] = field(default_factory=list)

    @property
    def active_players(self) -> list[MatchPlayer]:
        return [p for p in self.players.values() if p.status == "active"]

    @property
    def rounds_cleared(self) -> int:
        return self.round if self.phase == PHASE_ORDER[-1] else self.round - 1
