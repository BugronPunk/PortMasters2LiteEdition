from __future__ import annotations

import json
import secrets
import sqlite3
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any

from .config import SESSION_TTL_DAYS
from .security import compute_rank, hash_password, safe_int, utc_now_iso


class Database:
    def __init__(self, path: Path) -> None:
        self.path = path
        self.conn = sqlite3.connect(str(path), check_same_thread=False)
        self.conn.row_factory = sqlite3.Row
        self.conn.execute("PRAGMA journal_mode=WAL;")
        self.conn.execute("PRAGMA foreign_keys=ON;")
        self._init_schema()

    def _init_schema(self) -> None:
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
        self.conn.commit()

    def close(self) -> None:
        self.conn.close()

    def create_user(self, username: str, password: str) -> sqlite3.Row | None:
        salt_hex, pw_hex = hash_password(password)
        try:
            cur = self.conn.execute(
                "INSERT INTO users (username, pw_salt, pw_hash, created_at) VALUES (?, ?, ?, ?)",
                (username, salt_hex, pw_hex, utc_now_iso()),
            )
            self.conn.commit()
            return self.get_user_by_id(int(cur.lastrowid))
        except sqlite3.IntegrityError:
            return None

    def get_user_by_username(self, username: str) -> sqlite3.Row | None:
        return self.conn.execute(
            "SELECT * FROM users WHERE username = ? COLLATE NOCASE", (username,)
        ).fetchone()

    def get_user_by_id(self, user_id: int) -> sqlite3.Row | None:
        return self.conn.execute(
            "SELECT * FROM users WHERE id = ?", (user_id,)
        ).fetchone()

    def create_session(self, user_id: int) -> str:
        token = secrets.token_urlsafe(32)
        now = datetime.now(timezone.utc)
        expires = now + timedelta(days=SESSION_TTL_DAYS)
        self.conn.execute(
            "INSERT INTO sessions (token, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)",
            (
                token,
                user_id,
                now.isoformat(timespec="seconds"),
                expires.isoformat(timespec="seconds"),
            ),
        )
        self.conn.commit()
        return token

    def get_user_by_session(self, token: str) -> sqlite3.Row | None:
        row = self.conn.execute(
            "SELECT s.expires_at, u.* FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token = ?",
            (token,),
        ).fetchone()
        if not row:
            return None
        try:
            exp = datetime.fromisoformat(row["expires_at"])
            if exp.tzinfo is None:
                exp = exp.replace(tzinfo=timezone.utc)
            if exp < datetime.now(timezone.utc):
                self.delete_session(token)
                return None
        except ValueError:
            self.delete_session(token)
            return None
        return row

    def delete_session(self, token: str) -> None:
        self.conn.execute("DELETE FROM sessions WHERE token = ?", (token,))
        self.conn.commit()

    def update_user_meta(
        self,
        user_id: int,
        *,
        add_xp: int = 0,
        set_xp: int | None = None,
        score: int = 0,
        cleared: bool = False,
        unlocked_add: list[str] | None = None,
    ) -> sqlite3.Row:
        row = self.get_user_by_id(user_id)
        if not row:
            raise ValueError(f"Missing user {user_id}")
        xp = (
            max(row["xp"], safe_int(set_xp, row["xp"], 0, 10_000_000))
            if set_xp is not None
            else row["xp"] + max(0, add_xp)
        )
        best = max(row["best_score"], safe_int(score, 0, 0, 1_000_000))
        runs = row["runs_cleared"] + (1 if cleared else 0)
        try:
            unlocked = json.loads(row["unlocked_json"] or "[]")
            if not isinstance(unlocked, list):
                unlocked = []
        except json.JSONDecodeError:
            unlocked = []
        if unlocked_add:
            for item in unlocked_add:
                if isinstance(item, str) and item not in unlocked:
                    unlocked.append(item[:40])
        self.conn.execute(
            "UPDATE users SET xp = ?, best_score = ?, runs_cleared = ?, unlocked_json = ? WHERE id = ?",
            (xp, best, runs, json.dumps(unlocked), user_id),
        )
        self.conn.commit()
        updated = self.get_user_by_id(user_id)
        assert updated is not None
        return updated

    def add_match_record(
        self,
        *,
        user_id: int,
        match_uid: str,
        mode: str,
        outcome: str,
        score: int,
        gold: int,
        rounds_cleared: int,
        max_rounds: int,
        captain_id: str,
        ship_id: str,
        relics_count: int,
        players: list[dict[str, Any]],
    ) -> int:
        cur = self.conn.execute(
            """
            INSERT INTO match_records
            (user_id, match_uid, mode, outcome, score, gold, rounds_cleared, max_rounds,
             captain_id, ship_id, relics_count, players_json, played_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                user_id,
                match_uid,
                mode,
                outcome,
                score,
                gold,
                rounds_cleared,
                max_rounds,
                captain_id,
                ship_id,
                relics_count,
                json.dumps(players),
                utc_now_iso(),
            ),
        )
        self.conn.commit()
        return int(cur.lastrowid)

    def list_match_records(
        self, user_id: int, limit: int = 200
    ) -> list[dict[str, Any]]:
        rows = self.conn.execute(
            "SELECT * FROM match_records WHERE user_id = ? ORDER BY id DESC LIMIT ?",
            (user_id, limit),
        ).fetchall()
        out: list[dict[str, Any]] = []
        for r in rows:
            try:
                players = json.loads(r["players_json"] or "[]")
            except json.JSONDecodeError:
                players = []
            out.append(
                {
                    "id": r["id"],
                    "match_uid": r["match_uid"],
                    "mode": r["mode"],
                    "outcome": r["outcome"],
                    "score": r["score"],
                    "gold": r["gold"],
                    "rounds_cleared": r["rounds_cleared"],
                    "max_rounds": r["max_rounds"],
                    "captain_id": r["captain_id"],
                    "ship_id": r["ship_id"],
                    "relics_count": r["relics_count"],
                    "players": players,
                    "played_at": r["played_at"],
                }
            )
        return out

    def delete_match_record(self, user_id: int, record_id: int) -> bool:
        cur = self.conn.execute(
            "DELETE FROM match_records WHERE id = ? AND user_id = ?",
            (record_id, user_id),
        )
        self.conn.commit()
        return cur.rowcount > 0

    def clear_match_records(self, user_id: int) -> int:
        cur = self.conn.execute(
            "DELETE FROM match_records WHERE user_id = ?", (user_id,)
        )
        self.conn.commit()
        return cur.rowcount

    def user_payload(self, row: sqlite3.Row) -> dict[str, Any]:
        try:
            unlocked = json.loads(row["unlocked_json"] or "[]")
        except json.JSONDecodeError:
            unlocked = []
        return {
            "id": row["id"],
            "username": row["username"],
            "xp": row["xp"],
            "rank": compute_rank(row["xp"]),
            "best_score": row["best_score"],
            "runs_cleared": row["runs_cleared"],
            "unlocked": unlocked,
        }
