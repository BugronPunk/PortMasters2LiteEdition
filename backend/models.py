from __future__ import annotations

import asyncio
import time
from dataclasses import dataclass, field
from typing import Any

from websockets.asyncio.server import ServerConnection

from .config import MAX_ROUNDS


@dataclass
class ClientSession:
    ws: ServerConnection
    user_id: int | None = None
    username: str | None = None
    token: str | None = None
    chat_times: list[float] = field(default_factory=list)


@dataclass
class Invite:
    id: str
    kind: str
    sender_id: int
    sender_name: str
    target_id: int
    target_name: str
    room_id: str | None
    room_name: str | None
    expires_at: float
    sender_captain_id: str = "fleet_commander"
    sender_ship_id: str = "merchant_junk"
    expire_task: asyncio.Task[None] | None = None


@dataclass
class RoomMember:
    user_id: int
    username: str
    captain_id: str = "fleet_commander"
    ship_id: str = "merchant_junk"
    ready: bool = False


@dataclass
class Room:
    id: str
    name: str
    host_id: int
    max_players: int
    is_public: bool
    mode: str
    members: dict[int, RoomMember] = field(default_factory=dict)
    order: list[int] = field(default_factory=list)
    chat: list[dict[str, Any]] = field(default_factory=list)
    created_at: float = field(default_factory=time.monotonic)


@dataclass
class MatchPlayer:
    user_id: int
    username: str
    captain_id: str
    ship_id: str
    score: int = 0
    gold: int = 110
    relics_count: int = 0
    ship_level: int = 0
    rounds_cleared: int = 0
    ready: bool = False
    status: str = "active"
    connected: bool = True
    reconnect_deadline: float | None = None
    disconnect_task: asyncio.Task[None] | None = None
    snapshot: dict[str, Any] | None = None
    recorded: bool = False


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
    status: str = "open"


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
class Match:
    id: str
    mode: str
    name: str
    round: int = 1
    max_rounds: int = MAX_ROUNDS
    phase: str = "sea_lane"
    players: dict[int, MatchPlayer] = field(default_factory=dict)
    order: list[int] = field(default_factory=list)
    chat: list[dict[str, Any]] = field(default_factory=list)
    aid: list[AidRequest] = field(default_factory=list)
    loans: list[Loan] = field(default_factory=list)
    transfers: list[GoldTransfer] = field(default_factory=list)
    finished: bool = False
    started_at: float = field(default_factory=time.monotonic)
