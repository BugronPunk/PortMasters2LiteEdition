from __future__ import annotations

import json
import secrets
import sqlite3
from collections.abc import Iterable
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any

from .config import MAX_ROUNDS, SESSION_TTL_DAYS
from .security import hash_password


def utc_iso(days_ahead: int = 0) -> str:
    at = datetime.now(timezone.utc) + timedelta(days=days_ahead)
    return at.isoformat(timespec="seconds")


class Database:
    def __init__(self, path: Path) -> None:
        self.conn = sqlite3.connect(path)
        self.conn.row_factory = sqlite3.Row
        self.conn.execute("PRAGMA journal_mode=WAL;")
        self.conn.execute("PRAGMA foreign_keys=ON;")
        self.conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT NOT NULL UNIQUE COLLATE NOCASE,
                pw_salt TEXT NOT NULL,
                pw_hash TEXT NOT NULL,
                xp INTEGER NOT NULL DEFAULT 0,
                best_score INTEGER NOT NULL DEFAULT 0,
                runs_cleared INTEGER NOT NULL DEFAULT 0,
                unlocked_json TEXT NOT NULL DEFAULT '[]',
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS sessions (
                token TEXT PRIMARY KEY,
                user_id INTEGER NOT NULL,
                created_at TEXT NOT NULL,
                expires_at TEXT NOT NULL,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS match_records (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                match_uid TEXT NOT NULL,
                mode TEXT NOT NULL,
                outcome TEXT NOT NULL,
                score INTEGER NOT NULL DEFAULT 0,
                gold INTEGER NOT NULL DEFAULT 0,
                rounds_cleared INTEGER NOT NULL DEFAULT 0,
                max_rounds INTEGER NOT NULL DEFAULT 8,
                captain_id TEXT NOT NULL DEFAULT '',
                ship_id TEXT NOT NULL DEFAULT '',
                relics_count INTEGER NOT NULL DEFAULT 0,
                players_json TEXT NOT NULL DEFAULT '[]',
                played_at TEXT NOT NULL,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            );

            CREATE INDEX IF NOT EXISTS idx_records_user ON match_records(user_id, id DESC);
            """
        )

    def close(self) -> None:
        self.conn.close()

    def create_user(self, username: str, password: str) -> sqlite3.Row | None:
        salt = secrets.token_hex(16)
        try:
            with self.conn:
                self.conn.execute(
                    "INSERT INTO users (username, pw_salt, pw_hash, created_at) VALUES (?, ?, ?, ?)",
                    (username, salt, hash_password(password, salt), utc_iso()),
                )
        except sqlite3.IntegrityError:
            return None
        return self.get_user_by_username(username)

    def get_user_by_username(self, username: str) -> sqlite3.Row | None:
        return self.conn.execute(
            "SELECT * FROM users WHERE username = ?", (username,)
        ).fetchone()

    def _get_user(self, user_id: int) -> sqlite3.Row:
        return self.conn.execute(
            "SELECT * FROM users WHERE id = ?", (user_id,)
        ).fetchone()

    def create_session(self, user_id: int) -> str:
        token = secrets.token_urlsafe(32)
        with self.conn:
            self.conn.execute(
                "DELETE FROM sessions WHERE expires_at <= ?", (utc_iso(),)
            )
            self.conn.execute(
                "INSERT INTO sessions (token, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)",
                (token, user_id, utc_iso(), utc_iso(SESSION_TTL_DAYS)),
            )
        return token

    def get_user_by_session(self, token: str) -> sqlite3.Row | None:
        return self.conn.execute(
            """
            SELECT users.* FROM sessions JOIN users ON users.id = sessions.user_id
            WHERE sessions.token = ? AND sessions.expires_at > ?
            """,
            (token, utc_iso()),
        ).fetchone()

    def delete_session(self, token: str) -> None:
        with self.conn:
            self.conn.execute("DELETE FROM sessions WHERE token = ?", (token,))

    def update_progress(
        self,
        user_id: int,
        *,
        add_xp: int = 0,
        xp_total: int = 0,
        score: int = 0,
        cleared: bool = False,
        unlocked: Iterable[str] = (),
    ) -> int:
        row = self._get_user(user_id)
        xp = max(row["xp"] + add_xp, xp_total)
        trophies = dict.fromkeys([*json.loads(row["unlocked_json"]), *unlocked])
        with self.conn:
            self.conn.execute(
                "UPDATE users SET xp = ?, best_score = ?, runs_cleared = ?, unlocked_json = ? WHERE id = ?",
                (
                    xp,
                    max(row["best_score"], score),
                    row["runs_cleared"] + cleared,
                    json.dumps(list(trophies)),
                    user_id,
                ),
            )
        return xp

    def add_match_record(self, *, players: list[dict[str, Any]], **record: Any) -> None:
        with self.conn:
            self.conn.execute(
                """
                INSERT INTO match_records
                (user_id, match_uid, mode, outcome, score, gold, rounds_cleared, max_rounds,
                 captain_id, ship_id, relics_count, players_json, played_at)
                VALUES (:user_id, :match_uid, :mode, :outcome, :score, :gold, :rounds_cleared,
                 :max_rounds, :captain_id, :ship_id, :relics_count, :players_json, :played_at)
                """,
                {
                    **record,
                    "max_rounds": MAX_ROUNDS,
                    "players_json": json.dumps(players),
                    "played_at": utc_iso(),
                },
            )

    def list_match_records(self, user_id: int) -> list[dict[str, Any]]:
        records = []
        for row in self.conn.execute(
            """
            SELECT id, mode, outcome, score, gold, rounds_cleared, max_rounds,
                   captain_id, ship_id, relics_count, played_at, players_json
            FROM match_records WHERE user_id = ? ORDER BY id DESC
            """,
            (user_id,),
        ):
            record = dict(row)
            record["players"] = json.loads(record.pop("players_json"))
            records.append(record)
        return records

    def delete_match_record(self, user_id: int, record_id: int) -> None:
        with self.conn:
            self.conn.execute(
                "DELETE FROM match_records WHERE id = ? AND user_id = ?",
                (record_id, user_id),
            )

    def clear_match_records(self, user_id: int) -> None:
        with self.conn:
            self.conn.execute("DELETE FROM match_records WHERE user_id = ?", (user_id,))

    def user_payload(self, user_id: int) -> dict[str, Any]:
        row = self._get_user(user_id)
        return {
            "id": row["id"],
            "username": row["username"],
            "xp": row["xp"],
            "best_score": row["best_score"],
            "runs_cleared": row["runs_cleared"],
            "unlocked": json.loads(row["unlocked_json"]),
        }
