from __future__ import annotations

import json
import re
import secrets
import time
from collections.abc import Callable, Iterable, Mapping
from typing import Any

from .aid import AidMixin, clean_quick_message
from .config import (
    ACHIEVEMENTS,
    CAPTAIN_UNLOCK_RANKS,
    CHAT_BURST,
    CHAT_BURST_SECONDS,
    CHAT_HISTORY,
    CHAT_MAX_LENGTH,
    DEFAULT_CAPTAIN,
    DEFAULT_SHIP,
    LEGEND_RENOWN,
    MAX_GOLD,
    MAX_RECORD_ID,
    MAX_RELICS,
    MAX_ROUNDS,
    MAX_SCORE,
    MAX_XP,
    RECONNECT_GRACE_SECONDS,
    ROOM_GRACE_SECONDS,
    SHIP_UNLOCK_RANKS,
    USERNAME_RE,
)
from .database import Database
from .lobby import LobbyMixin
from .match_engine import MatchMixin
from .models import ClientSession, Invite, Match, Room
from .security import (
    compute_rank,
    pick_unlocked,
    safe_int,
    safe_str,
    verify_password,
)
from .trade import TradeMixin


def read_credentials(msg: dict[str, Any]) -> tuple[str, str]:
    password = msg.get("password")
    return safe_str(msg.get("username")), password if isinstance(password, str) else ""


def read_progress(msg: dict[str, Any]) -> dict[str, Any]:
    unlocked = msg.get("unlocked")
    return {
        "xp_total": safe_int(msg.get("xp"), 0, 0, MAX_XP),
        "unlocked": [
            item
            for item in ACHIEVEMENTS
            if isinstance(unlocked, list) and item in unlocked
        ],
    }


class PortMastersServer(LobbyMixin, MatchMixin, AidMixin, TradeMixin):
    def __init__(
        self, db: Database, broadcast: Callable[[Iterable[Any], str], None]
    ) -> None:
        self.db = db
        self.broadcast = broadcast
        self.clients: dict[int, ClientSession] = {}
        self.invites: dict[str, Invite] = {}
        self.cooldowns: dict[tuple[int, int], float] = {}
        self.rooms: dict[str, Room] = {}
        self.matches: dict[str, Match] = {}
        self.user_room: dict[int, str] = {}
        self.user_match: dict[int, str] = {}
        self.auth_commands = {
            "auth_register": self.handle_auth_register,
            "auth_login": self.handle_auth_login,
            "auth_resume": self.handle_auth_resume,
        }
        self.commands = {
            "logout": self.handle_logout,
            "sync": self.handle_sync,
            "sync_meta": self.handle_sync_meta,
            "solo_record": self.handle_solo_record,
            "history_list": self.handle_history_list,
            "history_delete": self.handle_history_delete,
            "history_clear": self.handle_history_clear,
            "chat_send": self.handle_chat_send,
            "lobby_refresh": self.handle_lobby_refresh,
            "invite_direct": self.handle_invite_direct,
            "invite_respond": self.handle_invite_respond,
            "room_create": self.handle_room_create,
            "room_join": self.handle_room_join,
            "room_leave": self.handle_room_leave,
            "room_invite": self.handle_room_invite,
            "room_kick": self.handle_room_kick,
            "room_loadout": self.handle_room_loadout,
            "room_start": self.handle_room_start,
            "mp_sync": self.handle_mp_sync,
            "mp_ready": self.handle_mp_ready,
            "mp_bankrupt": self.handle_mp_bankrupt,
            "mp_leave": self.handle_mp_leave,
            "aid_request": self.handle_aid_request,
            "aid_cancel": self.handle_aid_cancel,
            "aid_fund": self.handle_aid_fund,
            "loan_repay": self.handle_loan_repay,
            "trade_offer": self.handle_trade_offer,
            "trade_answer": self.handle_trade_answer,
            "trade_accept": self.handle_trade_accept,
            "trade_cancel": self.handle_trade_cancel,
        }

    def receive(self, sess: ClientSession, raw: str | bytes) -> None:
        try:
            msg = json.loads(raw)
        except ValueError:
            msg = None
        if not isinstance(msg, dict):
            self.send_error(sess, "BAD_REQUEST")
            return
        command = safe_str(msg.get("type"))
        if command in self.auth_commands:
            if sess.user_id is None:
                self.auth_commands[command](sess, msg)
        elif sess.user_id is None:
            self.send_error(sess, "AUTH_REQUIRED")
        elif command in self.commands:
            self.commands[command](sess, msg)
        else:
            self.send_error(sess, "BAD_REQUEST")

    def send(self, sess: ClientSession, payload: dict[str, Any]) -> None:
        self.broadcast([sess.ws], json.dumps(payload))

    def send_users(self, user_ids: Iterable[int], payload: dict[str, Any]) -> None:
        sockets = [self.clients[uid].ws for uid in user_ids if uid in self.clients]
        self.broadcast(sockets, json.dumps(payload))

    def send_error(self, sess: ClientSession, code: str, **extra: Any) -> None:
        self.send(sess, {"type": "error", "code": code, **extra})

    def _pick_loadout(
        self,
        sess: ClientSession,
        msg: dict[str, Any],
        captain_id: str = DEFAULT_CAPTAIN,
        ship_id: str = DEFAULT_SHIP,
    ) -> tuple[str, str]:
        return (
            pick_unlocked(
                msg.get("captain_id"), CAPTAIN_UNLOCK_RANKS, sess.rank, captain_id
            ),
            pick_unlocked(msg.get("ship_id"), SHIP_UNLOCK_RANKS, sess.rank, ship_id),
        )

    def handle_auth_register(self, sess: ClientSession, msg: dict[str, Any]) -> None:
        username, password = read_credentials(msg)
        if not USERNAME_RE.fullmatch(username):
            self.send_error(sess, "BAD_USERNAME")
            return
        if not 6 <= len(password) <= 128:
            self.send_error(sess, "BAD_PASSWORD")
            return
        user = self.db.create_user(username, password)
        if not user:
            self.send_error(sess, "USERNAME_TAKEN")
            return
        self._sign_in(sess, user, self.db.create_session(user["id"]))

    def handle_auth_login(self, sess: ClientSession, msg: dict[str, Any]) -> None:
        username, password = read_credentials(msg)
        user = self.db.get_user_by_username(username)
        if not user or not verify_password(password, user["pw_salt"], user["pw_hash"]):
            self.send_error(sess, "INVALID_CREDENTIALS")
            return
        self._sign_in(sess, user, self.db.create_session(user["id"]))

    def handle_auth_resume(self, sess: ClientSession, msg: dict[str, Any]) -> None:
        token = safe_str(msg.get("token"))
        user = self.db.get_user_by_session(token)
        if user:
            self._sign_in(sess, user, token)
        else:
            self.send(sess, {"type": "auth_required"})

    def _sign_in(
        self, sess: ClientSession, user: Mapping[str, Any], token: str
    ) -> None:
        uid = user["id"]
        replaced = self.clients.get(uid)
        if replaced:
            self.send(replaced, {"type": "session_replaced"})
            replaced.user_id = None
        sess.user_id = uid
        sess.username = user["username"]
        sess.token = token
        sess.rank = compute_rank(user["xp"])
        self.clients[uid] = sess

        room = self._room_of(uid)
        if room:
            room.members[uid].stop_grace()
        match = self._match_of(uid)
        self.send(
            sess,
            {
                "type": "auth_ok",
                "token": token,
                "has_active_match": match is not None,
                **self._account(uid),
            },
        )
        if match:
            player = match.players[uid]
            player.stop_grace()
            self.send(
                sess,
                {
                    "type": "match_resume",
                    "match": self.serialize_match(match),
                    "snapshot": player.snapshot,
                },
            )
            self.broadcast_match(match)
        self.broadcast_lobby()

    def disconnect(self, sess: ClientSession) -> None:
        uid = sess.user_id
        if uid is None:
            return
        del self.clients[uid]
        self._clear_user_invites(uid)
        room = self._room_of(uid)
        if room:
            room.members[uid].start_grace(ROOM_GRACE_SECONDS, self._leave_room)
        match = self._match_of(uid)
        if match and match.players[uid].status == "active":
            match.players[uid].start_grace(RECONNECT_GRACE_SECONDS, self._leave_match)
            self.broadcast_match(match)
        self.broadcast_lobby()

    def handle_logout(self, sess: ClientSession, _msg: dict[str, Any]) -> None:
        uid = sess.user_id
        self.db.delete_session(sess.token)
        del self.clients[uid]
        sess.user_id = None
        self._clear_user_invites(uid)
        self._remove_from_room(uid)
        self._leave_match(uid)

    def handle_sync(self, sess: ClientSession, _msg: dict[str, Any]) -> None:
        match = self._match_of(sess.user_id)
        if match:
            self._send_match_state(sess, match)
        else:
            self.send_lobby([sess.user_id])

    def _account(self, user_id: int) -> dict[str, Any]:
        return {
            "user": self.db.user_payload(user_id),
            "history": self.db.list_match_records(user_id),
        }

    def _save_progress(
        self,
        user_id: int,
        *,
        score: int = 0,
        cleared: bool = False,
        unlocked: Iterable[str] = (),
        **xp_changes: int,
    ) -> None:
        trophies = [*unlocked]
        if cleared:
            trophies.append("first_win")
            if score >= LEGEND_RENOWN:
                trophies.append("tycoon_300")
        xp = self.db.update_progress(
            user_id, score=score, cleared=cleared, unlocked=trophies, **xp_changes
        )
        if user_id in self.clients:
            self.clients[user_id].rank = compute_rank(xp)

    def handle_sync_meta(self, sess: ClientSession, msg: dict[str, Any]) -> None:
        self._save_progress(sess.user_id, **read_progress(msg))
        self.send(
            sess, {"type": "meta_updated", "user": self.db.user_payload(sess.user_id)}
        )

    def handle_solo_record(self, sess: ClientSession, msg: dict[str, Any]) -> None:
        outcome = msg.get("outcome")
        if outcome not in ("victory", "bankrupt"):
            self.send_error(sess, "BAD_REQUEST")
            return
        score = safe_int(msg.get("score"), 0, 0, MAX_SCORE)
        self._save_progress(
            sess.user_id,
            **read_progress(msg),
            score=score,
            cleared=outcome == "victory",
        )
        captain_id, ship_id = self._pick_loadout(sess, msg)
        self.db.add_match_record(
            user_id=sess.user_id,
            match_uid=f"solo-{secrets.token_hex(6)}",
            mode="solo",
            outcome=outcome,
            score=score,
            gold=safe_int(msg.get("gold"), 0, 0, MAX_GOLD),
            rounds_cleared=safe_int(msg.get("rounds_cleared"), 0, 0, MAX_ROUNDS),
            captain_id=captain_id,
            ship_id=ship_id,
            relics_count=safe_int(msg.get("relics_count"), 0, 0, MAX_RELICS),
            players=[],
        )
        self.send(sess, {"type": "meta_updated", **self._account(sess.user_id)})
        self.broadcast_lobby()

    def _send_history(self, sess: ClientSession, removed: str | None = None) -> None:
        self.send(
            sess,
            {
                "type": "history_data",
                "history": self.db.list_match_records(sess.user_id),
                "removed": removed,
            },
        )

    def handle_history_list(self, sess: ClientSession, _msg: dict[str, Any]) -> None:
        self._send_history(sess)

    def handle_history_delete(self, sess: ClientSession, msg: dict[str, Any]) -> None:
        record_id = safe_int(msg.get("id"), 0, 0, MAX_RECORD_ID)
        self.db.delete_match_record(sess.user_id, record_id)
        self._send_history(sess, "one")

    def handle_history_clear(self, sess: ClientSession, _msg: dict[str, Any]) -> None:
        self.db.clear_match_records(sess.user_id)
        self._send_history(sess, "all")

    def _chat_allowed(self, sess: ClientSession) -> bool:
        now = time.monotonic()
        sess.chat_times = [
            at for at in sess.chat_times if now - at < CHAT_BURST_SECONDS
        ]
        if len(sess.chat_times) >= CHAT_BURST:
            self.send_error(sess, "CHAT_RATE_LIMIT")
            return False
        sess.chat_times.append(now)
        return True

    def _post_chat(self, user_id: int, **content: Any) -> None:
        venue = self._match_of(user_id) or self._room_of(user_id)
        if isinstance(venue, Match):
            channel, seats, readers = "match", venue.players, self._seated(venue)
        else:
            channel, seats, readers = "room", venue.members, list(venue.members)
        entry = {
            "id": secrets.token_hex(6),
            "user_id": user_id,
            "username": seats[user_id].username,
            "captain_id": seats[user_id].captain_id,
            "ts": int(time.time()),
            **content,
        }
        venue.chat.append(entry)
        del venue.chat[:-CHAT_HISTORY]
        self.send_users(
            readers,
            {
                "type": "chat_message",
                "channel": channel,
                "channel_id": venue.id,
                "message": entry,
            },
        )

    def handle_chat_send(self, sess: ClientSession, msg: dict[str, Any]) -> None:
        quick = clean_quick_message(msg.get("quick"))
        raw_text = msg.get("text")
        text = re.sub(
            r"[\x00-\x1f\x7f\s]+",
            " ",
            raw_text if isinstance(raw_text, str) else "",
        ).strip()
        if not quick and not text:
            self.send_error(sess, "BAD_REQUEST")
        elif self.user_status(sess.user_id) == "idle":
            self.send_error(sess, "CHAT_NO_CHANNEL")
        elif self._chat_allowed(sess):
            content = {"quick": quick} if quick else {"text": text[:CHAT_MAX_LENGTH]}
            self._post_chat(sess.user_id, **content)
