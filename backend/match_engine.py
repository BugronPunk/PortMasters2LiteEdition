from __future__ import annotations

import secrets
from typing import Any

from .config import (
    CAPTAIN_START_LOADOUTS,
    GOLDEN_FLEET_GOLD,
    MAX_RELICS,
    MAX_ROUNDS,
    MAX_SCORE,
    MAX_SHIP_LEVEL,
    OUTCOME_XP,
    PHASE_ORDER,
    RECONNECT_GRACE_SECONDS,
)
from .models import ClientSession, Match, MatchPlayer, Room
from .security import safe_int

STATUS_ORDER = {"active": 2, "bankrupt": 1, "left": 0}


def standing_key(p: MatchPlayer) -> tuple[int, int, int]:
    return STATUS_ORDER[p.status], p.score, p.gold


def build_standings(match: Match) -> list[dict[str, Any]]:
    ordered = sorted(match.players.values(), key=standing_key, reverse=True)
    keys = [standing_key(p) for p in ordered]
    standings = []
    for p, key in zip(ordered, keys):
        placement = keys.index(key) + 1
        if p.status != "active":
            outcome = p.status
        elif placement > 1:
            outcome = "lost"
        else:
            outcome = "draw" if keys.count(key) > 1 else "won"
        standings.append(
            {
                "user_id": p.user_id,
                "username": p.username,
                "captain_id": p.captain_id,
                "ship_id": p.ship_id,
                "score": p.score,
                "gold": p.gold,
                "rounds_cleared": p.rounds_cleared,
                "relics_count": p.relics_count,
                "outcome": outcome,
                "placement": placement,
            }
        )
    return standings


class MatchMixin:
    def _match_of(self, user_id: int) -> Match | None:
        return self.matches.get(self.user_match.get(user_id, ""))

    def _seated(self, match: Match) -> list[int]:
        return [uid for uid in match.players if self.user_match.get(uid) == match.id]

    def _active_seat(
        self, sess: ClientSession
    ) -> tuple[Match, MatchPlayer] | tuple[None, None]:
        match = self._match_of(sess.user_id)
        player = match.players[sess.user_id] if match else None
        if not player or player.status != "active":
            return None, None
        return match, player

    def serialize_match(self, match: Match) -> dict[str, Any]:
        active = match.active_players
        return {
            "id": match.id,
            "mode": match.mode,
            "name": match.name,
            "host_name": match.host_name,
            "round": match.round,
            "phase": match.phase,
            "ready_count": sum(p.ready for p in active),
            "active_count": len(active),
            "chat": match.chat,
            "aid": [vars(request) for request in match.aid],
            "loans": [vars(loan) for loan in match.loans],
            "transfers": [vars(transfer) for transfer in match.transfers],
            "trades": [vars(trade) for trade in match.trades],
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
                    "ready": p.ready,
                    "status": p.status,
                    "connected": p.grace_timer is None,
                    "reconnect_left": (
                        p.grace_timer.seconds_left if p.grace_timer else 0
                    ),
                }
                for p in match.players.values()
            ],
        }

    def _send_match_state(self, sess: ClientSession, match: Match) -> None:
        self.send(sess, {"type": "match_state", "match": self.serialize_match(match)})

    def broadcast_match(self, match: Match, event: str = "match_state") -> None:
        self.send_users(
            self._seated(match), {"type": event, "match": self.serialize_match(match)}
        )

    def _launch_match(self, room: Room) -> None:
        match = Match(
            secrets.token_hex(6), room.mode, room.name, room.host.username, room.chat
        )
        self.matches[match.id] = match
        del self.rooms[room.id]
        for uid, seat in room.members.items():
            seat.stop_grace()
            self._clear_user_invites(uid)
            del self.user_room[uid]
            self.user_match[uid] = match.id
            gold, ship_level, relics_count = CAPTAIN_START_LOADOUTS[seat.captain_id]
            player = MatchPlayer(
                uid,
                seat.username,
                seat.captain_id,
                seat.ship_id,
                gold=gold,
                ship_level=ship_level,
                relics_count=relics_count,
            )
            match.players[uid] = player
            if uid not in self.clients:
                player.start_grace(RECONNECT_GRACE_SECONDS, self._leave_match)
        self.broadcast_match(match, "match_started")
        self.broadcast_lobby()

    def _record_progress(
        self, match: Match, player: MatchPlayer, msg: dict[str, Any]
    ) -> bool:
        if (msg.get("round"), msg.get("phase")) != (match.round, match.phase):
            return False
        player.score = safe_int(msg.get("score"), player.score, 0, MAX_SCORE)
        player.gold = self._settled_gold(match, player, msg)
        player.relics_count = safe_int(
            msg.get("relics_count"), player.relics_count, 0, MAX_RELICS
        )
        player.ship_level = safe_int(
            msg.get("ship_level"), player.ship_level, 0, MAX_SHIP_LEVEL
        )
        if isinstance(msg.get("snapshot"), dict):
            player.snapshot = msg["snapshot"]
        return True

    def handle_mp_sync(self, sess: ClientSession, msg: dict[str, Any]) -> None:
        match, player = self._active_seat(sess)
        if match and self._record_progress(match, player, msg):
            self.broadcast_match(match)

    def handle_mp_ready(self, sess: ClientSession, msg: dict[str, Any]) -> None:
        match, player = self._active_seat(sess)
        if not match:
            return
        if not self._record_progress(match, player, msg):
            self._send_match_state(sess, match)
            return
        player.ready = True
        self._close_aid(match, player.user_id)
        self._drop_trades(match, player.user_id)
        self._check_match_barrier(match)

    def handle_mp_bankrupt(self, sess: ClientSession, msg: dict[str, Any]) -> None:
        match, player = self._active_seat(sess)
        if not match:
            return
        player.score = safe_int(msg.get("score"), player.score, 0, MAX_SCORE)
        player.gold = 0
        self._retire(match, player, "bankrupt")

    def handle_mp_leave(self, sess: ClientSession, _msg: dict[str, Any]) -> None:
        self._leave_match(sess.user_id)

    def _leave_match(self, user_id: int) -> None:
        match = self._match_of(user_id)
        if match:
            del self.user_match[user_id]
            player = match.players[user_id]
            player.stop_grace()
            if player.status == "active":
                self._retire(match, player, "left")
        self.broadcast_lobby()

    def _retire(self, match: Match, player: MatchPlayer, status: str) -> None:
        player.status = status
        player.rounds_cleared = match.rounds_cleared
        self._drop_captain_aid(match, player.user_id)
        self._drop_trades(match, player.user_id)
        self._check_match_barrier(match)

    def _check_match_barrier(self, match: Match) -> None:
        active = match.active_players
        if len(active) > 1 and not all(p.ready for p in active):
            self.broadcast_match(match)
            return
        stage = PHASE_ORDER.index(match.phase)
        voyage_over = stage == len(PHASE_ORDER) - 1
        if len(active) <= 1 or (voyage_over and match.round == MAX_ROUNDS):
            self._finish_match(match)
            return
        if voyage_over:
            match.round += 1
        match.phase = PHASE_ORDER[0 if voyage_over else stage + 1]
        for p in active:
            p.ready = False
        self.broadcast_match(match, "match_advance")

    def _finish_match(self, match: Match) -> None:
        for p in match.active_players:
            p.rounds_cleared = match.rounds_cleared
        loan_results = self._settle_loans(match)
        standings = build_standings(match)
        seated = self._seated(match)
        del self.matches[match.id]
        for uid in seated:
            match.players[uid].stop_grace()
            del self.user_match[uid]
        for row in standings:
            uid = row["user_id"]
            xp_awarded = (
                OUTCOME_XP[row["outcome"]]
                + row["score"] // 8
                + row["rounds_cleared"] * 25
            )
            self.db.add_match_record(
                user_id=uid,
                match_uid=match.id,
                mode=match.mode,
                outcome=row["outcome"],
                score=row["score"],
                gold=row["gold"],
                rounds_cleared=row["rounds_cleared"],
                captain_id=row["captain_id"],
                ship_id=row["ship_id"],
                relics_count=row["relics_count"],
                players=standings,
            )
            self._save_progress(
                uid,
                add_xp=xp_awarded,
                score=row["score"],
                cleared=row["rounds_cleared"] == MAX_ROUNDS
                and row["outcome"] in ("won", "draw", "lost"),
                unlocked=["rich_250"] if row["gold"] >= GOLDEN_FLEET_GOLD else [],
            )
            if uid not in self.clients:
                continue
            result = {"type": "meta_updated"}
            if uid in seated:
                result = {
                    "type": "match_ended",
                    "mode": match.mode,
                    "standings": standings,
                    "loan_results": loan_results,
                    "xp_awarded": xp_awarded,
                }
            self.send_users([uid], {**result, **self._account(uid)})
        self.broadcast_lobby()
