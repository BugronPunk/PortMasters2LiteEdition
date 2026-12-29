from __future__ import annotations

import asyncio
import math
import secrets
import time
from collections.abc import Iterable
from typing import Any

from .config import (
    INVITE_EXPIRE_SECONDS,
    MAX_PLAYERS,
    REJECT_COOLDOWN_SECONDS,
)
from .models import ClientSession, Invite, Room, Seat, seconds_until
from .security import safe_int, safe_str


class LobbyMixin:
    def user_status(self, user_id: int) -> str:
        if user_id in self.user_match:
            return "in_match"
        if user_id in self.user_room:
            return "in_room"
        return "idle"

    def _room_of(self, user_id: int) -> Room | None:
        return self.rooms.get(self.user_room.get(user_id, ""))

    def _cooldowns_for(self, sender_id: int) -> dict[int, int]:
        now = time.monotonic()
        self.cooldowns = {
            pair: until for pair, until in self.cooldowns.items() if until > now
        }
        return {
            target_id: math.ceil(until - now)
            for (sender, target_id), until in self.cooldowns.items()
            if sender == sender_id
        }

    def _summarize_room(self, room: Room) -> dict[str, Any]:
        return {
            "id": room.id,
            "name": room.name,
            "mode": room.mode,
            "host_id": room.host.user_id,
            "host_name": room.host.username,
            "count": len(room.members),
            "max_players": room.max_players,
        }

    def _serialize_room(self, room: Room) -> dict[str, Any]:
        return {
            **self._summarize_room(room),
            "chat": room.chat,
            "members": [
                {
                    "user_id": m.user_id,
                    "username": m.username,
                    "captain_id": m.captain_id,
                    "ship_id": m.ship_id,
                    "ready": m.ready,
                }
                for m in room.members.values()
            ],
        }

    def _serialize_invite(self, inv: Invite) -> dict[str, Any]:
        return {
            "id": inv.id,
            "sender_name": inv.sender.username,
            "target_id": inv.target_id,
            "target_name": inv.target_name,
            "room": self._summarize_room(inv.room) if inv.room else None,
            "expires_in": seconds_until(inv.expire_timer),
        }

    def send_lobby(self, user_ids: Iterable[int]) -> None:
        shared = {
            "type": "lobby_state",
            "online": [
                {
                    "user_id": uid,
                    "username": sess.username,
                    "rank": sess.rank,
                    "status": self.user_status(uid),
                }
                for uid, sess in sorted(
                    self.clients.items(), key=lambda item: item[1].username.lower()
                )
            ],
            "rooms": [
                self._summarize_room(room)
                for room in reversed(self.rooms.values())
                if room.mode == "room"
            ],
        }
        for uid in user_ids:
            room = self._room_of(uid)
            invites = self.invites.values()
            self.send_users(
                [uid],
                {
                    **shared,
                    "my_room": self._serialize_room(room) if room else None,
                    "incoming_invites": [
                        self._serialize_invite(inv)
                        for inv in invites
                        if inv.target_id == uid
                    ],
                    "outgoing_invites": [
                        self._serialize_invite(inv)
                        for inv in invites
                        if inv.sender.user_id == uid
                    ],
                    "cooldowns": self._cooldowns_for(uid),
                },
            )

    def broadcast_lobby(self) -> None:
        self.send_lobby(self.clients)

    def handle_lobby_refresh(self, sess: ClientSession, _msg: dict[str, Any]) -> None:
        self.send_lobby([sess.user_id])

    def _new_seat(self, sess: ClientSession, msg: dict[str, Any]) -> Seat:
        return Seat(sess.user_id, sess.username, *self._pick_loadout(sess, msg))

    def _open_room(self, name: str, mode: str, max_players: int, host: Seat) -> Room:
        room = Room(secrets.token_hex(4), name, max_players, mode)
        self.rooms[room.id] = room
        self._take_seat(room, host)
        return room

    def _take_seat(self, room: Room, seat: Seat) -> None:
        room.members[seat.user_id] = seat
        self.user_room[seat.user_id] = room.id
        self._clear_user_invites(seat.user_id)

    def _remove_from_room(self, user_id: int) -> None:
        room = self._room_of(user_id)
        if not room:
            return
        leaving = [user_id]
        if room.mode == "duel":
            leaving = list(room.members)
            self.send_users(
                [uid for uid in leaving if uid != user_id], {"type": "duel_cancelled"}
            )
        for uid in leaving:
            room.members.pop(uid).stop_grace()
            del self.user_room[uid]
            self._clear_user_invites(uid)
        if not room.members:
            del self.rooms[room.id]

    def _leave_room(self, user_id: int) -> None:
        self._remove_from_room(user_id)
        self.broadcast_lobby()

    def _take_invite(self, invite_id: str) -> Invite:
        inv = self.invites.pop(invite_id)
        inv.expire_timer.cancel()
        return inv

    def _clear_user_invites(self, user_id: int) -> None:
        for inv in list(self.invites.values()):
            if user_id in (inv.sender.user_id, inv.target_id):
                self._take_invite(inv.id)

    def _expire_invite(self, invite_id: str) -> None:
        inv = self._take_invite(invite_id)
        self.send_users(
            [inv.sender.user_id],
            {"type": "invite_expired", "target_name": inv.target_name},
        )
        self.send_users(
            [inv.target_id],
            {"type": "invite_expired", "sender_name": inv.sender.username},
        )
        self.broadcast_lobby()

    def _send_invite(
        self, sess: ClientSession, target_id: int, sender: Seat, room: Room | None
    ) -> None:
        target = self.clients.get(target_id)
        if not target:
            self.send_error(sess, "TARGET_OFFLINE")
            return
        name = target.username
        wait = self._cooldowns_for(sess.user_id).get(target_id)
        if self.user_status(target_id) != "idle":
            self.send_error(sess, "TARGET_BUSY", target_name=name)
        elif wait:
            self.send_error(sess, "COOLDOWN", target_name=name, retry_after=wait)
        elif any(
            inv.sender.user_id == sess.user_id and inv.target_id == target_id
            for inv in self.invites.values()
        ):
            self.send_error(sess, "INVITE_PENDING", target_name=name)
        else:
            invite_id = secrets.token_hex(6)
            timer = asyncio.get_running_loop().call_later(
                INVITE_EXPIRE_SECONDS, self._expire_invite, invite_id
            )
            inv = Invite(invite_id, sender, target_id, name, room, timer)
            self.invites[invite_id] = inv
            details = self._serialize_invite(inv)
            self.send(target, {"type": "invite_received", "invite": details})
            self.send(sess, {"type": "invite_sent", "invite": details})
            self.broadcast_lobby()

    def handle_invite_direct(self, sess: ClientSession, msg: dict[str, Any]) -> None:
        target_id = msg.get("target_id")
        if not isinstance(target_id, int) or target_id == sess.user_id:
            self.send_error(sess, "BAD_REQUEST")
        elif self.user_status(sess.user_id) != "idle":
            self.send_error(sess, "BUSY_SELF")
        else:
            self._send_invite(sess, target_id, self._new_seat(sess, msg), None)

    def handle_invite_respond(self, sess: ClientSession, msg: dict[str, Any]) -> None:
        inv = self.invites.get(safe_str(msg.get("invite_id")))
        if not inv or inv.target_id != sess.user_id:
            self.send_error(sess, "INVITE_INVALID")
            return
        self._take_invite(inv.id)
        sender_id = inv.sender.user_id
        if not msg.get("accept"):
            self.cooldowns[(sender_id, inv.target_id)] = (
                time.monotonic() + REJECT_COOLDOWN_SECONDS
            )
            reply = {"type": "invite_rejected", "cooldown": REJECT_COOLDOWN_SECONDS}
        elif inv.room and inv.room.is_full:
            self.send_error(sess, "ROOM_FULL")
            reply = None
        else:
            room = inv.room or self._open_room("", "duel", 2, inv.sender)
            self._take_seat(room, self._new_seat(sess, msg))
            reply = {"type": "invite_accepted"}
        if reply:
            self.send_users([sender_id], {**reply, "target_name": inv.target_name})
        self.broadcast_lobby()

    def handle_room_create(self, sess: ClientSession, msg: dict[str, Any]) -> None:
        if self.user_status(sess.user_id) != "idle":
            self.send_error(sess, "BUSY_SELF")
            return
        self._open_room(
            safe_str(msg.get("name"), 32),
            "room",
            safe_int(msg.get("max_players"), MAX_PLAYERS, 2, MAX_PLAYERS),
            self._new_seat(sess, msg),
        )
        self.broadcast_lobby()

    def handle_room_join(self, sess: ClientSession, msg: dict[str, Any]) -> None:
        room = self.rooms.get(safe_str(msg.get("room_id")))
        if self.user_status(sess.user_id) != "idle":
            self.send_error(sess, "BUSY_SELF")
        elif not room or room.mode != "room":
            self.send_error(sess, "ROOM_CLOSED")
        elif room.is_full:
            self.send_error(sess, "ROOM_FULL")
        else:
            self._take_seat(room, self._new_seat(sess, msg))
            self.broadcast_lobby()

    def handle_room_leave(self, sess: ClientSession, _msg: dict[str, Any]) -> None:
        self._leave_room(sess.user_id)

    def _hosted_room(self, sess: ClientSession) -> Room | None:
        room = self._room_of(sess.user_id)
        if not room:
            self.send_error(sess, "NOT_IN_ROOM")
        elif room.mode != "room" or room.host.user_id != sess.user_id:
            self.send_error(sess, "HOST_ONLY")
        else:
            return room
        return None

    def handle_room_invite(self, sess: ClientSession, msg: dict[str, Any]) -> None:
        room = self._hosted_room(sess)
        if not room:
            return
        target_id = msg.get("target_id")
        if not isinstance(target_id, int):
            self.send_error(sess, "BAD_REQUEST")
        elif room.is_full:
            self.send_error(sess, "ROOM_FULL")
        elif target_id in room.members:
            self.send_error(sess, "ALREADY_IN_ROOM")
        else:
            self._send_invite(sess, target_id, room.host, room)

    def handle_room_kick(self, sess: ClientSession, msg: dict[str, Any]) -> None:
        room = self._hosted_room(sess)
        if not room:
            return
        target_id = msg.get("target_id")
        if not isinstance(target_id, int) or target_id == sess.user_id:
            self.send_error(sess, "BAD_REQUEST")
        elif target_id not in room.members:
            self.send_error(sess, "NOT_IN_THIS_ROOM")
        else:
            self._remove_from_room(target_id)
            self.send_users(
                [target_id],
                {"type": "room_kicked", "room": self._summarize_room(room)},
            )
            self.broadcast_lobby()

    def handle_room_loadout(self, sess: ClientSession, msg: dict[str, Any]) -> None:
        room = self._room_of(sess.user_id)
        if not room:
            self.send_error(sess, "NOT_IN_ROOM")
            return
        seat = room.members[sess.user_id]
        seat.captain_id, seat.ship_id = self._pick_loadout(
            sess, msg, seat.captain_id, seat.ship_id
        )
        seat.ready = msg.get("ready") is True
        if room.mode == "duel" and all(m.ready for m in room.members.values()):
            self._launch_match(room)
        else:
            self.broadcast_lobby()

    def handle_room_start(self, sess: ClientSession, _msg: dict[str, Any]) -> None:
        room = self._hosted_room(sess)
        if not room:
            return
        if len(room.members) < 2:
            self.send_error(sess, "NEED_TWO_CAPTAINS")
        else:
            self._launch_match(room)
