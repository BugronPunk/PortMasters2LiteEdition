from __future__ import annotations

import asyncio
import json
import logging
import re
import secrets
import sqlite3
import time
from pathlib import Path
from typing import Any

from websockets.asyncio.server import ServerConnection
from websockets.exceptions import ConnectionClosed
from websockets.http11 import Response

from .aid import AidMixin, clean_quick_message
from .config import FRONTEND_DIR, MAX_ROUNDS, USERNAME_RE
from .database import Database
from .http_static import StaticAssetServer
from .lobby import LobbyMixin
from .match_engine import MatchMixin
from .models import ClientSession, Invite, Match, Room
from .security import (
    compute_rank,
    safe_int,
    safe_str,
    valid_captain,
    valid_ship,
    verify_password,
)

log = logging.getLogger("portmasters")


class PortMastersServer(LobbyMixin, MatchMixin, AidMixin):
    def __init__(self, db: Database, frontend_dir: Path = FRONTEND_DIR) -> None:
        self.db = db
        self.static = StaticAssetServer(frontend_dir)
        self.clients: dict[int, ClientSession] = {}
        self.invites: dict[str, Invite] = {}
        self.cooldowns: dict[tuple[int, int], float] = {}
        self.rooms: dict[str, Room] = {}
        self.matches: dict[str, Match] = {}
        self.user_room: dict[int, str] = {}
        self.user_match: dict[int, str] = {}
        self.room_disconnect_tasks: dict[int, asyncio.Task[None]] = {}

    def _user_rank(self, user_id: int) -> int:
        row = self.db.get_user_by_id(user_id)
        return compute_rank(row["xp"]) if row else 1

    def process_request(
        self, connection: ServerConnection, request: Any
    ) -> Response | None:
        return self.static.handle_request(connection, request)

    async def send(self, ws: ServerConnection, payload: dict[str, Any]) -> None:
        try:
            await ws.send(json.dumps(payload))
        except ConnectionClosed:
            pass
        except Exception as exc:
            log.debug("Send failed: %s", exc)

    async def send_user(self, user_id: int, payload: dict[str, Any]) -> None:
        sess = self.clients.get(user_id)
        if sess:
            await self.send(sess.ws, payload)

    async def send_error(
        self, ws: ServerConnection, message: str, code: str = "ERROR", **extra: Any
    ) -> None:
        await self.send(
            ws, {"type": "error", "code": code, "message": message, **extra}
        )

    async def handle_auth_register(
        self, sess: ClientSession, msg: dict[str, Any]
    ) -> None:
        username = safe_str(msg.get("username"), "", 24)
        password = msg.get("password") if isinstance(msg.get("password"), str) else ""
        if not USERNAME_RE.match(username):
            await self.send_error(
                sess.ws,
                "Username must be 3 to 20 characters using letters, numbers, underscores, or dashes.",
                "BAD_USERNAME",
            )
            return
        if len(password) < 6 or len(password) > 128:
            await self.send_error(
                sess.ws, "Password must be 6 to 128 characters.", "BAD_PASSWORD"
            )
            return
        user = self.db.create_user(username, password)
        if not user:
            await self.send_error(
                sess.ws, "That username is already taken.", "USERNAME_TAKEN"
            )
            return
        await self._finish_auth(sess, user)

    async def handle_auth_login(self, sess: ClientSession, msg: dict[str, Any]) -> None:
        username = safe_str(msg.get("username"), "", 24)
        password = msg.get("password") if isinstance(msg.get("password"), str) else ""
        user = self.db.get_user_by_username(username)
        if not user or not verify_password(password, user["pw_salt"], user["pw_hash"]):
            await self.send_error(
                sess.ws, "Invalid username or password.", "INVALID_CREDENTIALS"
            )
            return
        await self._finish_auth(sess, user)

    async def handle_auth_resume(
        self, sess: ClientSession, msg: dict[str, Any]
    ) -> None:
        token = safe_str(msg.get("token"), "", 128)
        if not token:
            await self.send(sess.ws, {"type": "auth_required"})
            return
        user = self.db.get_user_by_session(token)
        if not user:
            await self.send(sess.ws, {"type": "auth_required"})
            return
        await self._finish_auth(sess, user, existing_token=token)

    async def _finish_auth(
        self, sess: ClientSession, user: sqlite3.Row, existing_token: str | None = None
    ) -> None:
        uid = int(user["id"])
        old_sess = self.clients.get(uid)
        if old_sess and old_sess is not sess:
            await self.send(old_sess.ws, {"type": "session_replaced"})
            old_sess.user_id = None
            old_sess.username = None
            try:
                await old_sess.ws.close()
            except Exception:
                pass

        token = existing_token or self.db.create_session(uid)
        sess.user_id = uid
        sess.username = user["username"]
        sess.token = token
        self.clients[uid] = sess
        pending_room_task = self.room_disconnect_tasks.pop(uid, None)
        if pending_room_task and not pending_room_task.done():
            pending_room_task.cancel()

        mid = self.user_match.get(uid)
        match = self.matches.get(mid) if mid else None
        mp = match.players.get(uid) if match else None
        resumable = bool(match and mp and mp.status != "left" and not match.finished)

        await self.send(
            sess.ws,
            {
                "type": "auth_ok",
                "token": token,
                "user": self.db.user_payload(user),
                "history": self.db.list_match_records(uid),
                "has_active_match": resumable,
            },
        )

        if resumable and match and mp:
            if mp.disconnect_task and not mp.disconnect_task.done():
                mp.disconnect_task.cancel()
            mp.disconnect_task = None
            mp.connected = True
            mp.reconnect_deadline = None
            await self.send(
                sess.ws,
                {
                    "type": "match_resume",
                    "match": self.serialize_match(match),
                    "snapshot": mp.snapshot,
                },
            )
            await self.broadcast_match(match, "match_state")

        await self.broadcast_lobby()

    async def handle_sync(self, user_id: int) -> None:
        match = self.matches.get(self.user_match.get(user_id, ""))
        if match:
            await self.send_user(
                user_id, {"type": "match_state", "match": self.serialize_match(match)}
            )
        else:
            await self.send_lobby_to(user_id)

    async def handle_logout(self, sess: ClientSession) -> None:
        if sess.token:
            self.db.delete_session(sess.token)
        uid = sess.user_id
        if uid is not None:
            await self._handle_user_depart(uid, explicit_logout=True)
            if self.clients.get(uid) is sess:
                del self.clients[uid]
        sess.user_id = None
        sess.username = None
        sess.token = None
        await self.send(sess.ws, {"type": "auth_required"})
        await self.broadcast_lobby()

    async def handle_solo_record(
        self, sess: ClientSession, msg: dict[str, Any]
    ) -> None:
        assert sess.user_id is not None and sess.username is not None
        outcome = safe_str(msg.get("outcome"), "", 16)
        if outcome not in ("victory", "bankrupt"):
            await self.send_error(sess.ws, "Invalid match outcome.", "BAD_OUTCOME")
            return
        score = safe_int(msg.get("score"), 0, 0, 50_000)
        gold = safe_int(msg.get("gold"), 0, 0, 100_000)
        rounds_cleared = safe_int(msg.get("rounds_cleared"), 0, 0, MAX_ROUNDS)
        rank = self._user_rank(sess.user_id)
        captain_id = valid_captain(msg.get("captain_id"), rank=rank)
        ship_id = valid_ship(msg.get("ship_id"), rank=rank)
        relics_count = safe_int(msg.get("relics_count"), 0, 0, 20)
        xp_total = msg.get("xp")
        unlocked_in = msg.get("unlocked")
        unlocked_add = (
            [x for x in unlocked_in if isinstance(x, str)]
            if isinstance(unlocked_in, list)
            else None
        )

        self.db.add_match_record(
            user_id=sess.user_id,
            match_uid=f"solo-{secrets.token_hex(6)}",
            mode="solo",
            outcome=outcome,
            score=score,
            gold=gold,
            rounds_cleared=rounds_cleared,
            max_rounds=MAX_ROUNDS,
            captain_id=captain_id,
            ship_id=ship_id,
            relics_count=relics_count,
            players=[
                {
                    "username": sess.username,
                    "score": score,
                    "gold": gold,
                    "status": outcome,
                    "placement": 1,
                    "captain_id": captain_id,
                    "ship_id": ship_id,
                }
            ],
        )
        updated = self.db.update_user_meta(
            sess.user_id,
            set_xp=(
                safe_int(xp_total, 0, 0, 10_000_000) if xp_total is not None else None
            ),
            score=score,
            cleared=(outcome == "victory"),
            unlocked_add=unlocked_add,
        )
        await self.send(
            sess.ws,
            {
                "type": "meta_updated",
                "user": self.db.user_payload(updated),
                "history": self.db.list_match_records(sess.user_id),
            },
        )
        await self.broadcast_lobby()

    async def handle_sync_meta(self, sess: ClientSession, msg: dict[str, Any]) -> None:
        assert sess.user_id is not None
        xp = msg.get("xp")
        unlocked_in = msg.get("unlocked")
        unlocked_add = (
            [x for x in unlocked_in if isinstance(x, str)]
            if isinstance(unlocked_in, list)
            else None
        )
        updated = self.db.update_user_meta(
            sess.user_id,
            set_xp=safe_int(xp, 0, 0, 10_000_000) if xp is not None else None,
            unlocked_add=unlocked_add,
        )
        await self.send(
            sess.ws, {"type": "meta_updated", "user": self.db.user_payload(updated)}
        )

    async def handle_history_list(self, sess: ClientSession) -> None:
        assert sess.user_id is not None
        await self.send(
            sess.ws,
            {
                "type": "history_data",
                "history": self.db.list_match_records(sess.user_id),
            },
        )

    async def handle_history_delete(
        self, sess: ClientSession, msg: dict[str, Any]
    ) -> None:
        assert sess.user_id is not None
        rec_id = safe_int(msg.get("id"), 0, 1, 10_000_000)
        ok = self.db.delete_match_record(sess.user_id, rec_id)
        await self.send(
            sess.ws,
            {
                "type": "history_data",
                "history": self.db.list_match_records(sess.user_id),
                "deleted_id": rec_id if ok else None,
            },
        )

    async def _chat_allowed(self, sess: ClientSession) -> bool:
        now_mono = time.monotonic()
        sess.chat_times = [t for t in sess.chat_times if now_mono - t < 4.0]
        if len(sess.chat_times) >= 5:
            await self.send_error(
                sess.ws,
                "Sending messages too quickly. Pause a moment.",
                code="CHAT_RATE_LIMIT",
            )
            return False
        sess.chat_times.append(now_mono)
        return True

    def _match_chat_recipients(self, match: Match) -> list[int]:
        return [
            p.user_id
            for p in match.players.values()
            if p.connected and p.status != "left" and p.user_id in self.clients
            and self.user_match.get(p.user_id) == match.id
        ]

    async def _push_chat(
        self,
        channel: str,
        channel_id: str,
        chat_log: list[dict[str, Any]],
        recipients: list[int],
        entry: dict[str, Any],
    ) -> None:
        chat_log.append(entry)
        if len(chat_log) > 60:
            del chat_log[:-60]
        payload = {
            "type": "chat_message",
            "channel": channel,
            "channel_id": channel_id,
            "message": entry,
        }
        for r_uid in recipients:
            await self.send_user(r_uid, payload)

    async def handle_chat_send(
        self, sess: ClientSession, msg: dict[str, Any]
    ) -> None:
        assert sess.user_id is not None and sess.username is not None
        quick = clean_quick_message(msg.get("quick"))
        raw = "" if quick else msg.get("text")
        if not isinstance(raw, str):
            await self.send_error(sess.ws, "Message cannot be empty.", code="CHAT_EMPTY")
            return
        text = re.sub(r"[\x00-\x1f\x7f]+", " ", raw).strip()
        text = re.sub(r"\s+", " ", text)[:240].strip()
        if not text and not quick:
            await self.send_error(sess.ws, "Message cannot be empty.", code="CHAT_EMPTY")
            return
        if not await self._chat_allowed(sess):
            return

        uid = sess.user_id
        channel: str | None = None
        channel_id: str | None = None
        captain_id = "player_avatar"
        recipients: list[int] = []
        chat_log: list[dict[str, Any]] | None = None

        mid = self.user_match.get(uid)
        match = self.matches.get(mid) if mid else None
        if match and not match.finished and uid in match.players:
            mp = match.players[uid]
            if mp.status != "left":
                channel = "match"
                channel_id = match.id
                captain_id = mp.captain_id or "player_avatar"
                recipients = self._match_chat_recipients(match)
                chat_log = match.chat

        if channel is None and not quick:
            rid = self.user_room.get(uid)
            room = self.rooms.get(rid) if rid else None
            if room and uid in room.members:
                channel = "room"
                channel_id = room.id
                captain_id = room.members[uid].captain_id or "player_avatar"
                recipients = [
                    m_uid for m_uid in room.order if m_uid in self.clients
                ]
                chat_log = room.chat

        if channel is None or channel_id is None or chat_log is None:
            await self.send_error(
                sess.ws,
                "Join a co-op room or match to chat.",
                code="CHAT_NO_CHANNEL",
            )
            return

        entry = {
            "id": secrets.token_hex(6),
            "user_id": uid,
            "username": sess.username,
            "captain_id": captain_id,
            "text": text,
            "ts": int(time.time()),
        }
        if quick:
            entry["quick"] = quick
        await self._push_chat(channel, channel_id, chat_log, recipients, entry)

    async def handle_history_clear(self, sess: ClientSession) -> None:
        assert sess.user_id is not None
        count = self.db.clear_match_records(sess.user_id)
        await self.send(
            sess.ws,
            {"type": "history_data", "history": [], "cleared_count": count},
        )

    def shutdown(self) -> None:
        for inv in list(self.invites.values()):
            if inv.expire_task and not inv.expire_task.done():
                inv.expire_task.cancel()
        self.invites.clear()
        for task in list(self.room_disconnect_tasks.values()):
            if not task.done():
                task.cancel()
        self.room_disconnect_tasks.clear()
        for match in list(self.matches.values()):
            for mp in match.players.values():
                if mp.disconnect_task and not mp.disconnect_task.done():
                    mp.disconnect_task.cancel()

    async def handle_connection(self, ws: ServerConnection) -> None:
        sess = ClientSession(ws=ws)
        try:
            async for raw in ws:
                if not isinstance(raw, str):
                    continue
                try:
                    msg = json.loads(raw)
                except json.JSONDecodeError:
                    await self.send_error(ws, "Invalid JSON payload.", code="BAD_JSON")
                    continue
                if not isinstance(msg, dict):
                    continue
                t = msg.get("type")
                if t == "ping":
                    await self.send(ws, {"type": "pong"})
                    continue
                if t == "auth_register":
                    await self.handle_auth_register(sess, msg)
                    continue
                if t == "auth_login":
                    await self.handle_auth_login(sess, msg)
                    continue
                if t == "auth_resume":
                    await self.handle_auth_resume(sess, msg)
                    continue

                if sess.user_id is None:
                    await self.send_error(ws, "Sign in required.", code="AUTH_REQUIRED")
                    continue

                if t == "logout":
                    await self.handle_logout(sess)
                elif t == "sync":
                    await self.handle_sync(sess.user_id)
                elif t == "lobby_refresh":
                    await self.send_lobby_to(sess.user_id)
                elif t == "solo_record":
                    await self.handle_solo_record(sess, msg)
                elif t == "sync_meta":
                    await self.handle_sync_meta(sess, msg)
                elif t == "history_list":
                    await self.handle_history_list(sess)
                elif t == "history_delete":
                    await self.handle_history_delete(sess, msg)
                elif t == "history_clear":
                    await self.handle_history_clear(sess)
                elif t == "invite_direct":
                    await self.handle_invite_direct(sess, msg)
                elif t == "invite_respond":
                    await self.handle_invite_respond(sess, msg)
                elif t == "room_create":
                    await self.handle_room_create(sess, msg)
                elif t == "room_join":
                    await self.handle_room_join(sess, msg)
                elif t == "room_leave":
                    await self.handle_room_leave(sess)
                elif t == "room_invite":
                    await self.handle_room_invite(sess, msg)
                elif t == "room_kick":
                    await self.handle_room_kick(sess, msg)
                elif t == "room_loadout":
                    await self.handle_room_loadout(sess, msg)
                elif t == "room_start":
                    await self.handle_room_start(sess)
                elif t == "mp_sync":
                    await self.handle_mp_sync(sess, msg)
                elif t == "mp_ready":
                    await self.handle_mp_ready(sess, msg)
                elif t == "mp_bankrupt":
                    await self.handle_mp_bankrupt(sess, msg)
                elif t == "mp_leave":
                    await self.handle_mp_leave(sess)
                elif t == "aid_request":
                    await self.handle_aid_request(sess, msg)
                elif t == "aid_cancel":
                    await self.handle_aid_cancel(sess)
                elif t == "aid_fund":
                    await self.handle_aid_fund(sess, msg)
                elif t == "loan_repay":
                    await self.handle_loan_repay(sess, msg)
                elif t == "chat_send":
                    await self.handle_chat_send(sess, msg)
                else:
                    await self.send_error(
                        ws, f"Unknown command: {t}", code="UNKNOWN_COMMAND", command=str(t)
                    )
        except ConnectionClosed:
            pass
        except Exception as exc:
            log.exception("WebSocket error: %s", exc)
        finally:
            uid = sess.user_id
            if uid is not None and self.clients.get(uid) is sess:
                del self.clients[uid]
                await self._handle_user_depart(uid, explicit_logout=False)
                await self.broadcast_lobby()
