from __future__ import annotations

import asyncio
import json
import logging
import math
import secrets
import time
from typing import Any

from .config import (
    CAPTAIN_START_LOADOUTS,
    MAX_ROUNDS,
    PHASE_ORDER,
    RECONNECT_GRACE_SECONDS,
)
from .models import ClientSession, Match, MatchPlayer, Room
from .security import safe_int, safe_str

log = logging.getLogger("portmasters")


class MatchMixin:
    def serialize_match(self, match: Match) -> dict[str, Any]:
        now = time.monotonic()
        active_players = [p for p in match.players.values() if p.status == "active"]
        ready_count = sum(1 for p in active_players if p.ready)
        return {
            "id": match.id,
            "mode": match.mode,
            "name": match.name,
            "round": match.round,
            "max_rounds": match.max_rounds,
            "phase": match.phase,
            "finished": match.finished,
            "ready_count": ready_count,
            "active_count": len(active_players),
            "chat": match.chat[-50:],
            **self.serialize_aid(match),
            "players": [
                {
                    "user_id": p.user_id,
                    "username": p.username,
                    "captain_id": p.captain_id,
                    "ship_id": p.ship_id,
                    "score": p.score,
                    "gold": p.gold,
                    "relics_count": p.relics_count,
                    "ship_level": p.ship_level,
                    "rounds_cleared": p.rounds_cleared,
                    "ready": p.ready,
                    "status": p.status,
                    "connected": p.connected,
                    "reconnect_left": (
                        max(0, int(math.ceil(p.reconnect_deadline - now)))
                        if (not p.connected and p.reconnect_deadline)
                        else 0
                    ),
                }
                for uid in match.order
                if (p := match.players.get(uid))
            ],
        }

    async def broadcast_match(
        self,
        match: Match,
        event: str = "match_state",
        extra: dict[str, Any] | None = None,
    ) -> None:
        payload: dict[str, Any] = {"type": event, "match": self.serialize_match(match)}
        if extra:
            payload.update(extra)
        for uid in match.order:
            p = match.players.get(uid)
            if p and p.connected:
                await self.send_user(uid, payload)

    async def _launch_match_from_room(self, room: Room) -> None:
        self._clear_room_invites(room.id)
        self.rooms.pop(room.id, None)

        mid = secrets.token_hex(6)
        match = Match(
            id=mid,
            mode=room.mode,
            name=room.name,
            round=1,
            max_rounds=MAX_ROUNDS,
            phase="sea_lane",
            chat=list(room.chat[-50:]),
        )
        for uid in room.order:
            m = room.members[uid]
            self.user_room.pop(uid, None)
            self.user_match[uid] = mid
            start_gold, start_lv, start_relics = CAPTAIN_START_LOADOUTS.get(
                m.captain_id, (110, 1, 1)
            )
            match.players[uid] = MatchPlayer(
                user_id=uid,
                username=m.username,
                captain_id=m.captain_id,
                ship_id=m.ship_id,
                gold=start_gold,
                ship_level=start_lv,
                relics_count=start_relics,
                connected=(uid in self.clients),
            )
            match.order.append(uid)

        self.matches[mid] = match
        await self.broadcast_match(match, "match_started")
        await self.broadcast_lobby()

    async def handle_mp_sync(self, sess: ClientSession, msg: dict[str, Any]) -> None:
        assert sess.user_id is not None
        mid = self.user_match.get(sess.user_id)
        match = self.matches.get(mid) if mid else None
        if not match or match.finished:
            return
        mp = match.players.get(sess.user_id)
        if not mp or mp.status != "active":
            return
        client_phase = safe_str(msg.get("phase"), match.phase, 24)
        client_round = safe_int(msg.get("round"), match.round, 1, MAX_ROUNDS)
        if client_phase != match.phase or client_round != match.round:
            return
        mp.score = safe_int(msg.get("score"), mp.score, 0, 50_000)
        self._record_reported_gold(match, mp, msg)
        mp.relics_count = safe_int(msg.get("relics_count"), mp.relics_count, 0, 20)
        mp.ship_level = safe_int(msg.get("ship_level"), mp.ship_level, 0, 3)
        mp.rounds_cleared = max(
            mp.rounds_cleared,
            safe_int(msg.get("rounds_cleared"), mp.rounds_cleared, 0, MAX_ROUNDS),
        )
        if isinstance(msg.get("snapshot"), dict):
            raw = json.dumps(msg["snapshot"])
            if len(raw) < 120_000:
                mp.snapshot = msg["snapshot"]
        await self.broadcast_match(match, "match_state")

    async def handle_mp_ready(self, sess: ClientSession, msg: dict[str, Any]) -> None:
        assert sess.user_id is not None
        mid = self.user_match.get(sess.user_id)
        match = self.matches.get(mid) if mid else None
        if not match or match.finished:
            return
        mp = match.players.get(sess.user_id)
        if not mp or mp.status != "active":
            return
        client_phase = safe_str(msg.get("phase"), match.phase, 24)
        client_round = safe_int(msg.get("round"), match.round, 1, MAX_ROUNDS)
        if client_phase != match.phase or client_round != match.round:
            await self.send_user(
                sess.user_id,
                {"type": "match_state", "match": self.serialize_match(match)},
            )
            return
        mp.score = safe_int(msg.get("score"), mp.score, 0, 50_000)
        self._record_reported_gold(match, mp, msg)
        mp.relics_count = safe_int(msg.get("relics_count"), mp.relics_count, 0, 20)
        mp.ship_level = safe_int(msg.get("ship_level"), mp.ship_level, 0, 3)
        if isinstance(msg.get("snapshot"), dict):
            raw = json.dumps(msg["snapshot"])
            if len(raw) < 120_000:
                mp.snapshot = msg["snapshot"]

        mp.ready = True
        self._close_aid(match, mp.user_id)
        await self._check_match_barrier(match)

    async def handle_mp_bankrupt(
        self, sess: ClientSession, msg: dict[str, Any]
    ) -> None:
        assert sess.user_id is not None
        mid = self.user_match.get(sess.user_id)
        match = self.matches.get(mid) if mid else None
        if not match or match.finished:
            return
        mp = match.players.get(sess.user_id)
        if not mp or mp.status != "active":
            return
        mp.score = safe_int(msg.get("score"), mp.score, 0, 50_000)
        mp.gold = safe_int(msg.get("gold"), mp.gold, 0, 100_000)
        mp.rounds_cleared = max(mp.rounds_cleared, max(0, match.round - 1))
        mp.status = "bankrupt"
        mp.ready = True
        self._drop_captain_aid(match, mp.user_id)
        await self._check_match_barrier(match)

    async def handle_mp_leave(self, sess: ClientSession) -> None:
        assert sess.user_id is not None
        await self._forfeit_from_match(sess.user_id)
        await self.broadcast_lobby()

    async def _forfeit_from_match(self, user_id: int) -> None:
        mid = self.user_match.pop(user_id, None)
        if not mid or mid not in self.matches:
            return
        match = self.matches[mid]
        mp = match.players.get(user_id)
        if not mp:
            return
        if mp.disconnect_task and not mp.disconnect_task.done():
            mp.disconnect_task.cancel()
        mp.disconnect_task = None
        mp.connected = False
        if not match.finished and mp.status == "active":
            mp.status = "left"
            mp.ready = True
            self._drop_captain_aid(match, user_id)
            mp.rounds_cleared = max(mp.rounds_cleared, max(0, match.round - 1))
        if not match.finished:
            await self._check_match_barrier(match)

    async def _disconnect_grace_expire(self, match_id: str, user_id: int) -> None:
        try:
            await asyncio.sleep(RECONNECT_GRACE_SECONDS)
        except asyncio.CancelledError:
            return
        match = self.matches.get(match_id)
        if not match or match.finished:
            return
        mp = match.players.get(user_id)
        if not mp or mp.connected or mp.status != "active":
            return
        log.info("Reconnect grace expired for %s in match %s", mp.username, match_id)
        self.user_match.pop(user_id, None)
        mp.status = "left"
        mp.ready = True
        self._drop_captain_aid(match, user_id)
        mp.rounds_cleared = max(mp.rounds_cleared, max(0, match.round - 1))
        mp.reconnect_deadline = None
        await self._check_match_barrier(match)
        await self.broadcast_lobby()

    async def _check_match_barrier(self, match: Match) -> None:
        if match.finished:
            return
        active = [p for p in match.players.values() if p.status == "active"]
        if len(active) <= 1:
            await self._finish_match(match)
            return
        if all(p.ready for p in active):
            idx = PHASE_ORDER.index(match.phase)
            if idx < len(PHASE_ORDER) - 1:
                next_phase = PHASE_ORDER[idx + 1]
                if next_phase == "shipyard":
                    for p in active:
                        p.rounds_cleared = max(p.rounds_cleared, match.round)
                match.phase = next_phase
                for p in active:
                    p.ready = False
                await self.broadcast_match(match, "match_advance")
            else:
                if match.round >= match.max_rounds:
                    for p in active:
                        p.rounds_cleared = match.max_rounds
                    await self._finish_match(match)
                else:
                    match.round += 1
                    match.phase = PHASE_ORDER[0]
                    for p in active:
                        p.ready = False
                    await self.broadcast_match(match, "match_advance")
        else:
            await self.broadcast_match(match, "match_state")

    async def _finish_match(self, match: Match) -> None:
        if match.finished:
            return
        match.finished = True
        loan_results = self._settle_loans(match)

        status_rank = {"active": 2, "bankrupt": 1, "left": 0}
        ordered = sorted(
            match.players.values(),
            key=lambda p: (status_rank.get(p.status, 0), p.score, p.gold),
            reverse=True,
        )
        top = ordered[0] if ordered else None
        top_key = (status_rank.get(top.status, 0), top.score, top.gold) if top else None
        tied_top = [
            p
            for p in ordered
            if (status_rank.get(p.status, 0), p.score, p.gold) == top_key
        ]
        is_draw = len(tied_top) > 1

        outcomes: dict[int, tuple[str, int]] = {}
        for p in ordered:
            if p.status == "left":
                outcomes[p.user_id] = ("left", 0)
            elif p.status == "bankrupt":
                outcomes[p.user_id] = ("bankrupt", 20)
            elif is_draw and (status_rank.get(p.status, 0), p.score, p.gold) == top_key:
                outcomes[p.user_id] = ("draw", 65)
            elif (status_rank.get(p.status, 0), p.score, p.gold) == top_key:
                outcomes[p.user_id] = ("won", 95)
            else:
                outcomes[p.user_id] = ("lost", 45)

        standings = []
        prev_key: tuple[int, int, int] | None = None
        prev_place = 1
        for idx, p in enumerate(ordered, start=1):
            cur_key = (status_rank.get(p.status, 0), p.score, p.gold)
            placement = prev_place if cur_key == prev_key else idx
            prev_key = cur_key
            prev_place = placement
            standings.append(
                {
                    "user_id": p.user_id,
                    "username": p.username,
                    "score": p.score,
                    "gold": p.gold,
                    "status": p.status,
                    "outcome": outcomes[p.user_id][0],
                    "rounds_cleared": p.rounds_cleared,
                    "placement": placement,
                    "captain_id": p.captain_id,
                    "ship_id": p.ship_id,
                }
            )

        for p in ordered:
            if p.disconnect_task and not p.disconnect_task.done():
                p.disconnect_task.cancel()
            p.disconnect_task = None
            still_seated = self.user_match.get(p.user_id) == match.id
            if still_seated:
                self.user_match.pop(p.user_id, None)

            outcome, xp_bonus = outcomes[p.user_id]
            if not p.recorded:
                self.db.add_match_record(
                    user_id=p.user_id,
                    match_uid=match.id,
                    mode=match.mode,
                    outcome=outcome,
                    score=p.score,
                    gold=p.gold,
                    rounds_cleared=p.rounds_cleared,
                    max_rounds=match.max_rounds,
                    captain_id=p.captain_id,
                    ship_id=p.ship_id,
                    relics_count=p.relics_count,
                    players=standings,
                )
                p.recorded = True
                xp_awarded = xp_bonus + max(0, p.score // 8) + p.rounds_cleared * 25
                updated = self.db.update_user_meta(
                    p.user_id,
                    add_xp=xp_awarded,
                    score=p.score,
                    cleared=(outcome in ("won", "draw")),
                )
                account = {
                    "user": self.db.user_payload(updated),
                    "history": self.db.list_match_records(p.user_id),
                }
                if not still_seated:
                    await self.send_user(
                        p.user_id, {"type": "meta_updated", **account}
                    )
                    continue
                await self.send_user(
                    p.user_id,
                    {
                        "type": "match_ended",
                        "match": self.serialize_match(match),
                        "standings": standings,
                        "loan_results": loan_results,
                        "your_outcome": outcome,
                        "xp_awarded": xp_awarded,
                        **account,
                    },
                )

        self.matches.pop(match.id, None)
        await self.broadcast_lobby()

    async def _room_disconnect_grace_expire(self, user_id: int) -> None:
        try:
            await asyncio.sleep(8.0)
        except asyncio.CancelledError:
            return
        self.room_disconnect_tasks.pop(user_id, None)
        if user_id not in self.clients and user_id in self.user_room:
            await self._remove_from_room(user_id)
            await self.broadcast_lobby()

    async def _handle_user_depart(
        self, user_id: int, explicit_logout: bool = False
    ) -> None:
        self._clear_user_invites(user_id)
        if user_id in self.user_room:
            old_task = self.room_disconnect_tasks.pop(user_id, None)
            if old_task and not old_task.done():
                old_task.cancel()
            if explicit_logout:
                await self._remove_from_room(user_id)
            else:
                self.room_disconnect_tasks[user_id] = asyncio.create_task(
                    self._room_disconnect_grace_expire(user_id)
                )
        mid = self.user_match.get(user_id)
        if mid and mid in self.matches:
            if explicit_logout:
                await self._forfeit_from_match(user_id)
            else:
                match = self.matches[mid]
                mp = match.players.get(user_id)
                if mp and mp.status == "active" and not match.finished:
                    mp.connected = False
                    mp.reconnect_deadline = time.monotonic() + RECONNECT_GRACE_SECONDS
                    if mp.disconnect_task and not mp.disconnect_task.done():
                        mp.disconnect_task.cancel()
                    mp.disconnect_task = asyncio.create_task(
                        self._disconnect_grace_expire(mid, user_id)
                    )
                    await self.broadcast_match(match, "match_state")
