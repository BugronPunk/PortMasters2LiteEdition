from __future__ import annotations

import asyncio
import math
import secrets
import time
from typing import Any

from .config import INVITE_EXPIRE_SECONDS, REJECT_COOLDOWN_SECONDS
from .models import ClientSession, Invite, Room, RoomMember
from .security import (
    compute_rank,
    plural_seconds,
    safe_int,
    safe_str,
    valid_captain,
    valid_ship,
)


class LobbyMixin:
    def _prune_cooldowns(self) -> None:
        now = time.monotonic()
        expired = [k for k, v in self.cooldowns.items() if v <= now]
        for k in expired:
            del self.cooldowns[k]

    def get_cooldown_remaining(self, sender_id: int, target_id: int) -> int:
        self._prune_cooldowns()
        deadline = self.cooldowns.get((sender_id, target_id))
        if not deadline:
            return 0
        rem = deadline - time.monotonic()
        return max(0, int(math.ceil(rem))) if rem > 0 else 0

    def user_status(self, user_id: int) -> str:
        if user_id in self.user_match:
            return "in_match"
        if user_id in self.user_room:
            return "in_room"
        return "idle"

    def serialize_room(self, room: Room) -> dict[str, Any]:
        return {
            "id": room.id,
            "name": room.name,
            "host_id": room.host_id,
            "host_name": (
                room.members[room.host_id].username
                if room.host_id in room.members
                else ""
            ),
            "max_players": room.max_players,
            "is_public": room.is_public,
            "mode": room.mode,
            "count": len(room.members),
            "chat": room.chat[-50:],
            "members": [
                {
                    "user_id": m.user_id,
                    "username": m.username,
                    "captain_id": m.captain_id,
                    "ship_id": m.ship_id,
                    "ready": m.ready,
                    "is_host": m.user_id == room.host_id,
                }
                for uid in room.order
                if (m := room.members.get(uid))
            ],
        }

    def serialize_invite(self, inv: Invite) -> dict[str, Any]:
        return {
            "id": inv.id,
            "kind": inv.kind,
            "sender_id": inv.sender_id,
            "sender_name": inv.sender_name,
            "target_id": inv.target_id,
            "target_name": inv.target_name,
            "room_id": inv.room_id,
            "room_name": inv.room_name,
            "expires_in": max(0, int(math.ceil(inv.expires_at - time.monotonic()))),
        }

    async def send_lobby_to(self, user_id: int) -> None:
        sess = self.clients.get(user_id)
        if not sess:
            return
        self._prune_cooldowns()
        online = []
        cooldowns: dict[str, int] = {}
        for uid, other in sorted(
            self.clients.items(), key=lambda kv: (kv[1].username or "").lower()
        ):
            if not other.username:
                continue
            rem = self.get_cooldown_remaining(user_id, uid)
            if rem > 0:
                cooldowns[str(uid)] = rem
            row = self.db.get_user_by_id(uid)
            online.append(
                {
                    "user_id": uid,
                    "username": other.username,
                    "rank": compute_rank(row["xp"]) if row else 1,
                    "status": self.user_status(uid),
                    "is_self": uid == user_id,
                }
            )
        public_rooms = [
            self.serialize_room(r)
            for r in sorted(
                self.rooms.values(), key=lambda x: x.created_at, reverse=True
            )
            if r.is_public
        ]
        my_room_id = self.user_room.get(user_id)
        my_room = (
            self.serialize_room(self.rooms[my_room_id])
            if (my_room_id and my_room_id in self.rooms)
            else None
        )
        incoming = [
            self.serialize_invite(inv)
            for inv in self.invites.values()
            if inv.target_id == user_id
        ]
        outgoing = [
            self.serialize_invite(inv)
            for inv in self.invites.values()
            if inv.sender_id == user_id
        ]
        await self.send(
            sess.ws,
            {
                "type": "lobby_state",
                "online": online,
                "rooms": public_rooms,
                "my_room": my_room,
                "incoming_invites": incoming,
                "outgoing_invites": outgoing,
                "cooldowns": cooldowns,
            },
        )

    async def broadcast_lobby(self) -> None:
        for uid in list(self.clients.keys()):
            await self.send_lobby_to(uid)

    def _cancel_invite_obj(self, inv_id: str) -> Invite | None:
        inv = self.invites.pop(inv_id, None)
        if inv and inv.expire_task and not inv.expire_task.done():
            inv.expire_task.cancel()
        return inv

    async def _expire_invite_later(self, inv_id: str) -> None:
        try:
            await asyncio.sleep(INVITE_EXPIRE_SECONDS)
        except asyncio.CancelledError:
            return
        inv = self.invites.pop(inv_id, None)
        if not inv:
            return
        await self.send_user(
            inv.sender_id,
            {
                "type": "invite_expired",
                "invite_id": inv_id,
                "target_name": inv.target_name,
            },
        )
        await self.send_user(
            inv.target_id,
            {
                "type": "invite_expired",
                "invite_id": inv_id,
                "sender_name": inv.sender_name,
            },
        )
        await self.broadcast_lobby()

    def _clear_user_invites(self, user_id: int) -> None:
        to_remove = [
            iid
            for iid, inv in self.invites.items()
            if inv.sender_id == user_id or inv.target_id == user_id
        ]
        for iid in to_remove:
            self._cancel_invite_obj(iid)

    def _clear_room_invites(self, room_id: str) -> None:
        to_remove = [iid for iid, inv in self.invites.items() if inv.room_id == room_id]
        for iid in to_remove:
            self._cancel_invite_obj(iid)

    async def handle_invite_direct(
        self, sess: ClientSession, msg: dict[str, Any]
    ) -> None:
        assert sess.user_id is not None and sess.username is not None
        target_id = safe_int(msg.get("target_id"), 0, 1, 10_000_000)
        if target_id == sess.user_id:
            await self.send_error(sess.ws, "You cannot invite yourself.", code="INVITE_SELF")
            return
        if self.user_status(sess.user_id) != "idle":
            await self.send_error(
                sess.ws,
                "Leave your current room or match before sending a duel invite.",
                code="BUSY_SELF_DUEL",
            )
            return
        target = self.clients.get(target_id)
        if not target or not target.username:
            await self.send_error(
                sess.ws, "That captain is no longer online.", code="TARGET_OFFLINE"
            )
            return
        if self.user_status(target_id) != "idle":
            await self.send_error(
                sess.ws,
                f"{target.username} is busy right now.",
                code="TARGET_BUSY",
                target_name=target.username,
            )
            return
        rem = self.get_cooldown_remaining(sess.user_id, target_id)
        if rem > 0:
            await self.send_error(
                sess.ws,
                f"Wait {plural_seconds(rem)} before inviting {target.username} again.",
                code="COOLDOWN",
                target_id=target_id,
                target_name=target.username,
                retry_after=rem,
            )
            return
        if any(
            i.sender_id == sess.user_id
            and i.target_id == target_id
            and i.kind == "direct"
            for i in self.invites.values()
        ):
            await self.send_error(
                sess.ws,
                f"You already have a pending invite to {target.username}.",
                code="INVITE_PENDING",
                target_name=target.username,
            )
            return

        sender_rank = self._user_rank(sess.user_id)
        inv_id = secrets.token_hex(6)
        inv = Invite(
            id=inv_id,
            kind="direct",
            sender_id=sess.user_id,
            sender_name=sess.username,
            target_id=target_id,
            target_name=target.username,
            room_id=None,
            room_name=None,
            expires_at=time.monotonic() + INVITE_EXPIRE_SECONDS,
            sender_captain_id=valid_captain(msg.get("captain_id"), rank=sender_rank),
            sender_ship_id=valid_ship(msg.get("ship_id"), rank=sender_rank),
        )
        inv.expire_task = asyncio.create_task(self._expire_invite_later(inv_id))
        self.invites[inv_id] = inv
        await self.send_user(
            target_id, {"type": "invite_received", "invite": self.serialize_invite(inv)}
        )
        await self.send_user(
            sess.user_id, {"type": "invite_sent", "invite": self.serialize_invite(inv)}
        )
        await self.broadcast_lobby()

    async def handle_room_create(
        self, sess: ClientSession, msg: dict[str, Any]
    ) -> None:
        assert sess.user_id is not None and sess.username is not None
        if self.user_status(sess.user_id) != "idle":
            await self.send_error(
                sess.ws, "Leave your current room or match first.", code="BUSY_SELF"
            )
            return
        rank = self._user_rank(sess.user_id)
        max_p = safe_int(msg.get("max_players"), 5, 2, 5)
        name = safe_str(msg.get("name"), "", 32) or f"{sess.username}'s Fleet"
        cap = valid_captain(msg.get("captain_id"), rank=rank)
        ship = valid_ship(msg.get("ship_id"), rank=rank)

        rid = secrets.token_hex(4).upper()
        room = Room(
            id=rid,
            name=name,
            host_id=sess.user_id,
            max_players=max_p,
            is_public=True,
            mode="room",
        )
        room.members[sess.user_id] = RoomMember(
            sess.user_id, sess.username, cap, ship, ready=False
        )
        room.order.append(sess.user_id)
        self.rooms[rid] = room
        self.user_room[sess.user_id] = rid
        self._clear_user_invites(sess.user_id)
        await self.broadcast_lobby()

    async def handle_room_join(self, sess: ClientSession, msg: dict[str, Any]) -> None:
        assert sess.user_id is not None and sess.username is not None
        if self.user_status(sess.user_id) != "idle":
            await self.send_error(
                sess.ws, "Leave your current room or match first.", code="BUSY_SELF"
            )
            return
        rid = safe_str(msg.get("room_id"), "", 16).upper()
        room = self.rooms.get(rid)
        if not room or not room.is_public:
            await self.send_error(
                sess.ws, "That room is no longer open.", code="ROOM_CLOSED"
            )
            return
        if len(room.members) >= room.max_players:
            await self.send_error(sess.ws, "That room is full.", code="ROOM_FULL")
            return
        rank = self._user_rank(sess.user_id)
        cap = valid_captain(msg.get("captain_id"), rank=rank)
        ship = valid_ship(msg.get("ship_id"), rank=rank)
        room.members[sess.user_id] = RoomMember(
            sess.user_id, sess.username, cap, ship, ready=False
        )
        room.order.append(sess.user_id)
        self.user_room[sess.user_id] = rid
        self._clear_user_invites(sess.user_id)
        await self.broadcast_lobby()

    async def handle_room_leave(self, sess: ClientSession) -> None:
        assert sess.user_id is not None
        await self._remove_from_room(sess.user_id)
        await self.broadcast_lobby()

    async def _remove_from_room(self, user_id: int, kicked: bool = False) -> None:
        rid = self.user_room.pop(user_id, None)
        if not rid:
            return
        room = self.rooms.get(rid)
        if not room:
            return
        room.members.pop(user_id, None)
        room.order = [uid for uid in room.order if uid != user_id]
        if kicked:
            await self.send_user(
                user_id, {"type": "room_kicked", "room_name": room.name}
            )
        if not room.members:
            self._clear_room_invites(rid)
            self.rooms.pop(rid, None)
            return
        if not room.is_public and room.mode == "duel" and len(room.members) < 2:
            remaining_uid = room.order[0]
            self.user_room.pop(remaining_uid, None)
            self._clear_room_invites(rid)
            self.rooms.pop(rid, None)
            await self.send_user(
                remaining_uid,
                {
                    "type": "duel_cancelled",
                    "code": "OPPONENT_LEFT_DUEL",
                    "message": "Your opponent left the duel lobby.",
                },
            )
            return
        if room.host_id == user_id:
            room.host_id = room.order[0]

    async def handle_room_invite(
        self, sess: ClientSession, msg: dict[str, Any]
    ) -> None:
        assert sess.user_id is not None and sess.username is not None
        rid = self.user_room.get(sess.user_id)
        room = self.rooms.get(rid) if rid else None
        if not room:
            await self.send_error(sess.ws, "You are not in a room.", code="NOT_IN_ROOM")
            return
        if room.host_id != sess.user_id:
            await self.send_error(
                sess.ws, "Only the room host can invite captains.", code="HOST_ONLY_INVITE"
            )
            return
        if len(room.members) >= room.max_players:
            await self.send_error(sess.ws, "Your room is already full.", code="ROOM_FULL")
            return
        target_id = safe_int(msg.get("target_id"), 0, 1, 10_000_000)
        if target_id == sess.user_id:
            await self.send_error(
                sess.ws, "You cannot invite yourself.", code="INVITE_SELF"
            )
            return
        if target_id in room.members:
            await self.send_error(
                sess.ws, "That captain is already in the room.", code="ALREADY_IN_ROOM"
            )
            return
        target = self.clients.get(target_id)
        if not target or not target.username:
            await self.send_error(
                sess.ws, "That captain is no longer online.", code="TARGET_OFFLINE"
            )
            return
        if self.user_status(target_id) != "idle":
            await self.send_error(
                sess.ws,
                f"{target.username} is busy right now.",
                code="TARGET_BUSY",
                target_name=target.username,
            )
            return
        rem = self.get_cooldown_remaining(sess.user_id, target_id)
        if rem > 0:
            await self.send_error(
                sess.ws,
                f"Wait {plural_seconds(rem)} before inviting {target.username} again.",
                code="COOLDOWN",
                target_id=target_id,
                target_name=target.username,
                retry_after=rem,
            )
            return
        if any(
            i.sender_id == sess.user_id
            and i.target_id == target_id
            and i.room_id == room.id
            for i in self.invites.values()
        ):
            await self.send_error(
                sess.ws,
                f"{target.username} already has an invite to this room.",
                code="ROOM_INVITE_PENDING",
                target_name=target.username,
            )
            return

        inv_id = secrets.token_hex(6)
        inv = Invite(
            id=inv_id,
            kind="room",
            sender_id=sess.user_id,
            sender_name=sess.username,
            target_id=target_id,
            target_name=target.username,
            room_id=room.id,
            room_name=room.name,
            expires_at=time.monotonic() + INVITE_EXPIRE_SECONDS,
        )
        inv.expire_task = asyncio.create_task(self._expire_invite_later(inv_id))
        self.invites[inv_id] = inv
        await self.send_user(
            target_id, {"type": "invite_received", "invite": self.serialize_invite(inv)}
        )
        await self.send_user(
            sess.user_id, {"type": "invite_sent", "invite": self.serialize_invite(inv)}
        )
        await self.broadcast_lobby()

    async def handle_room_kick(self, sess: ClientSession, msg: dict[str, Any]) -> None:
        assert sess.user_id is not None
        rid = self.user_room.get(sess.user_id)
        room = self.rooms.get(rid) if rid else None
        if not room:
            await self.send_error(sess.ws, "You are not in a room.", code="NOT_IN_ROOM")
            return
        if room.mode != "room":
            await self.send_error(
                sess.ws,
                "You can only remove captains from a public room.",
                code="PUBLIC_ROOM_ONLY_KICK",
            )
            return
        if room.host_id != sess.user_id:
            await self.send_error(
                sess.ws, "Only the host can remove captains.", code="HOST_ONLY_KICK"
            )
            return
        target_id = safe_int(msg.get("target_id"), 0, 1, 10_000_000)
        if target_id == sess.user_id:
            await self.send_error(
                sess.ws,
                "You cannot remove yourself. Leave the room instead.",
                code="KICK_SELF",
            )
            return
        if target_id not in room.members:
            await self.send_error(
                sess.ws, "Captain is not in this room.", code="NOT_IN_THIS_ROOM"
            )
            return
        await self._remove_from_room(target_id, kicked=True)
        await self.broadcast_lobby()

    async def handle_room_loadout(
        self, sess: ClientSession, msg: dict[str, Any]
    ) -> None:
        assert sess.user_id is not None
        rid = self.user_room.get(sess.user_id)
        room = self.rooms.get(rid) if rid else None
        if not room or sess.user_id not in room.members:
            return
        rank = self._user_rank(sess.user_id)
        m = room.members[sess.user_id]
        if "captain_id" in msg:
            m.captain_id = valid_captain(msg.get("captain_id"), m.captain_id, rank=rank)
        if "ship_id" in msg:
            m.ship_id = valid_ship(msg.get("ship_id"), m.ship_id, rank=rank)
        if "ready" in msg:
            m.ready = bool(msg.get("ready"))
        await self.broadcast_lobby()
        if (
            room.mode == "duel"
            and len(room.members) == 2
            and all(x.ready for x in room.members.values())
        ):
            await self._launch_match_from_room(room)

    async def handle_room_start(self, sess: ClientSession) -> None:
        assert sess.user_id is not None
        rid = self.user_room.get(sess.user_id)
        room = self.rooms.get(rid) if rid else None
        if not room:
            await self.send_error(sess.ws, "You are not in a room.", code="NOT_IN_ROOM")
            return
        if room.host_id != sess.user_id:
            await self.send_error(
                sess.ws, "Only the host can start the match.", code="HOST_ONLY_START"
            )
            return
        if room.mode == "duel":
            if len(room.members) < 2:
                await self.send_error(
                    sess.ws,
                    "Both captains must join before the duel starts.",
                    code="DUEL_NEED_BOTH",
                )
                return
            if not all(x.ready for x in room.members.values()):
                await self.send_error(
                    sess.ws,
                    "Both captains must ready up before the duel starts.",
                    code="DUEL_NEED_READY",
                )
                return
        elif len(room.members) < 2:
            await self.send_error(
                sess.ws, "Need at least 2 captains to start.", code="NEED_TWO_CAPTAINS"
            )
            return
        await self._launch_match_from_room(room)

    async def handle_invite_respond(
        self, sess: ClientSession, msg: dict[str, Any]
    ) -> None:
        assert sess.user_id is not None and sess.username is not None
        inv_id = safe_str(msg.get("invite_id"), "", 32)
        accept = bool(msg.get("accept"))
        inv = self.invites.get(inv_id)
        if not inv or inv.target_id != sess.user_id:
            await self.send_error(
                sess.ws, "This invite is no longer valid.", code="INVITE_INVALID"
            )
            return

        self._cancel_invite_obj(inv_id)

        if not accept:
            self.cooldowns[(inv.sender_id, inv.target_id)] = (
                time.monotonic() + REJECT_COOLDOWN_SECONDS
            )
            await self.send_user(
                inv.sender_id,
                {
                    "type": "invite_rejected",
                    "invite_id": inv_id,
                    "target_id": inv.target_id,
                    "target_name": inv.target_name,
                    "kind": inv.kind,
                    "cooldown": int(REJECT_COOLDOWN_SECONDS),
                },
            )
            await self.broadcast_lobby()
            return

        if self.user_status(sess.user_id) != "idle":
            await self.send_error(
                sess.ws, "Leave your current room or match first.", code="BUSY_SELF"
            )
            await self.broadcast_lobby()
            return

        rank = self._user_rank(sess.user_id)
        cap = valid_captain(msg.get("captain_id"), rank=rank)
        ship = valid_ship(msg.get("ship_id"), rank=rank)

        if inv.kind == "room":
            room = self.rooms.get(inv.room_id or "")
            if not room:
                await self.send_error(
                    sess.ws, "That room has closed.", code="ROOM_CLOSED"
                )
                await self.broadcast_lobby()
                return
            if len(room.members) >= room.max_players:
                await self.send_error(
                    sess.ws, "That room is already full.", code="ROOM_FULL"
                )
                await self.broadcast_lobby()
                return
            room.members[sess.user_id] = RoomMember(
                sess.user_id, sess.username, cap, ship, ready=False
            )
            room.order.append(sess.user_id)
            self.user_room[sess.user_id] = room.id
            self._clear_user_invites(sess.user_id)
            await self.send_user(
                inv.sender_id,
                {
                    "type": "invite_accepted",
                    "target_name": inv.target_name,
                    "kind": "room",
                    "room_name": room.name,
                },
            )
            await self.broadcast_lobby()
            return

        if (
            self.user_status(inv.sender_id) != "idle"
            or inv.sender_id not in self.clients
        ):
            await self.send_error(
                sess.ws,
                f"{inv.sender_name} is no longer available.",
                code="SENDER_UNAVAILABLE",
                sender_name=inv.sender_name,
            )
            await self.broadcast_lobby()
            return

        sender_cap = inv.sender_captain_id
        sender_ship = inv.sender_ship_id
        rid = secrets.token_hex(4).upper()
        room = Room(
            id=rid,
            name=f"{inv.sender_name} vs {sess.username}",
            host_id=inv.sender_id,
            max_players=2,
            is_public=False,
            mode="duel",
        )
        room.members[inv.sender_id] = RoomMember(
            inv.sender_id, inv.sender_name, sender_cap, sender_ship, ready=False
        )
        room.members[sess.user_id] = RoomMember(
            sess.user_id, sess.username, cap, ship, ready=False
        )
        room.order = [inv.sender_id, sess.user_id]
        self.rooms[rid] = room
        self.user_room[inv.sender_id] = rid
        self.user_room[sess.user_id] = rid
        self._clear_user_invites(inv.sender_id)
        self._clear_user_invites(sess.user_id)
        await self.send_user(
            inv.sender_id,
            {
                "type": "invite_accepted",
                "target_name": inv.target_name,
                "kind": "direct",
            },
        )
        await self.broadcast_lobby()
