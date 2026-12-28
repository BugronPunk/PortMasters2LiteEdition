from __future__ import annotations

import secrets
import time
from typing import Any

from .config import (
    AID_MAX_AMOUNT,
    AID_REASONS,
    ARTISAN_TYPES,
    CRAFTED_GOODS,
    PORTS,
    RAW_GOODS,
)
from .models import AidRequest, ClientSession, GoldTransfer, Loan, Match, MatchPlayer
from .security import safe_int, safe_str


def clean_quick_message(val: Any) -> dict[str, Any] | None:
    if not isinstance(val, dict):
        return None
    kind = val.get("kind")
    if kind in ("raw", "crafted"):
        names = RAW_GOODS if kind == "raw" else CRAFTED_GOODS
        goods = val.get("goods")
        goods = goods if isinstance(goods, dict) else {}
        return {
            "kind": kind,
            "goods": {name: safe_int(goods.get(name), 0, 0, 999) for name in names},
        }
    if kind == "artisans":
        crew = val.get("crew")
        crew = crew if isinstance(crew, dict) else {}
        clean_crew = {}
        for name in ARTISAN_TYPES:
            row = crew.get(name)
            row = row if isinstance(row, dict) else {}
            clean_crew[name] = {
                "skilled": safe_int(row.get("skilled"), 0, 0, 99),
                "unskilled": safe_int(row.get("unskilled"), 0, 0, 99),
            }
        return {"kind": kind, "crew": clean_crew}
    if kind in ("cargo", "order"):
        port = val.get("port")
        rows = val.get("items")
        if port not in PORTS or not isinstance(rows, list):
            return None
        items = [
            {"good": row["good"], "n": safe_int(row.get("n"), 1, 1, 99)}
            for row in rows[:3]
            if isinstance(row, dict) and row.get("good") in RAW_GOODS + CRAFTED_GOODS
        ]
        if not items:
            return None
        return {
            "kind": kind,
            "port": port,
            "items": items,
            "gold": safe_int(val.get("gold"), 0, 0, 9_999),
            "elite": kind == "order" and val.get("elite") is True,
        }
    return None


class AidMixin:
    def serialize_aid(self, match: Match) -> dict[str, Any]:
        return {
            "aid": [
                {
                    "id": a.id,
                    "user_id": a.user_id,
                    "username": a.username,
                    "amount": a.amount,
                    "reason": a.reason,
                    "status": a.status,
                    "helper_name": a.helper_name,
                }
                for a in match.aid
            ],
            "loans": [
                {
                    "id": loan.id,
                    "lender_id": loan.lender_id,
                    "lender_name": loan.lender_name,
                    "borrower_id": loan.borrower_id,
                    "borrower_name": loan.borrower_name,
                    "amount": loan.amount,
                }
                for loan in match.loans
                if loan.status == "open"
            ],
            "transfers": [
                {
                    "seq": tr.seq,
                    "kind": tr.kind,
                    "from_id": tr.from_id,
                    "from_name": tr.from_name,
                    "to_id": tr.to_id,
                    "to_name": tr.to_name,
                    "amount": tr.amount,
                }
                for tr in match.transfers[-200:]
            ],
        }

    def _record_reported_gold(
        self, match: Match, mp: MatchPlayer, msg: dict[str, Any]
    ) -> None:
        latest = match.transfers[-1].seq if match.transfers else 0
        applied = safe_int(msg.get("aid_seq"), latest, 0, latest)
        gold = safe_int(msg.get("gold"), mp.gold, -100_000, 100_000)
        for tr in match.transfers:
            if tr.seq <= applied:
                continue
            if tr.from_id == mp.user_id:
                gold -= tr.amount
            elif tr.to_id == mp.user_id:
                gold += tr.amount
        mp.gold = max(0, min(100_000, gold))

    def _transfer_gold(
        self,
        match: Match,
        giver: MatchPlayer,
        receiver: MatchPlayer,
        amount: int,
        kind: str,
    ) -> None:
        giver.gold -= amount
        receiver.gold += amount
        match.transfers.append(
            GoldTransfer(
                seq=match.transfers[-1].seq + 1 if match.transfers else 1,
                kind=kind,
                from_id=giver.user_id,
                from_name=giver.username,
                to_id=receiver.user_id,
                to_name=receiver.username,
                amount=amount,
            )
        )

    def _close_aid(self, match: Match, user_id: int) -> None:
        for request in match.aid:
            if request.user_id == user_id and request.status == "open":
                request.status = "closed"

    def _drop_captain_aid(self, match: Match, user_id: int) -> None:
        self._close_aid(match, user_id)
        for loan in match.loans:
            if loan.status == "open" and user_id in (loan.lender_id, loan.borrower_id):
                loan.status = "void"

    def _settle_loans(self, match: Match) -> list[dict[str, Any]]:
        open_loans = [loan for loan in match.loans if loan.status == "open"]
        defaulted: set[int] = set()
        while True:
            balance = {p.user_id: p.gold for p in match.players.values()}
            for loan in open_loans:
                balance[loan.borrower_id] -= loan.amount
                if loan.borrower_id not in defaulted:
                    balance[loan.lender_id] += loan.amount
            failed = {
                loan.borrower_id
                for loan in open_loans
                if balance[loan.borrower_id] < 0 and loan.borrower_id not in defaulted
            }
            if not failed:
                break
            defaulted |= failed
        results = []
        for loan in open_loans:
            repaid = loan.borrower_id not in defaulted
            loan.status = "repaid" if repaid else "defaulted"
            results.append(
                {
                    "borrower_name": loan.borrower_name,
                    "lender_name": loan.lender_name,
                    "amount": loan.amount,
                    "repaid": repaid,
                }
            )
        for p in match.players.values():
            if p.user_id in defaulted:
                p.status = "bankrupt"
                p.gold = 0
            else:
                p.gold = balance[p.user_id]
        return results

    def _active_seat(
        self, sess: ClientSession
    ) -> tuple[Match, MatchPlayer] | tuple[None, None]:
        assert sess.user_id is not None
        mid = self.user_match.get(sess.user_id)
        match = self.matches.get(mid) if mid else None
        mp = match.players.get(sess.user_id) if match else None
        if not match or match.finished or not mp or mp.status != "active":
            return None, None
        return match, mp

    async def handle_aid_request(
        self, sess: ClientSession, msg: dict[str, Any]
    ) -> None:
        match, mp = self._active_seat(sess)
        if not match or not mp or mp.ready:
            return
        amount = safe_int(msg.get("amount"), 0)
        reason = safe_str(msg.get("reason"))
        if reason not in AID_REASONS or not 1 <= amount <= AID_MAX_AMOUNT:
            await self.send_error(
                sess.ws, "That Gold request is not valid.", code="AID_INVALID"
            )
            return
        if any(a.user_id == mp.user_id and a.status == "open" for a in match.aid):
            await self.send_error(
                sess.ws, "You already have an open Gold request.", code="AID_OPEN"
            )
            return
        if not await self._chat_allowed(sess):
            return
        request = AidRequest(
            id=secrets.token_hex(6),
            user_id=mp.user_id,
            username=mp.username,
            amount=amount,
            reason=reason,
        )
        match.aid = [a for a in match.aid if a.status == "open"] + [
            a for a in match.aid if a.status != "open"
        ][-40:]
        match.aid.append(request)
        await self.broadcast_match(match)
        await self._push_chat(
            "match",
            match.id,
            match.chat,
            self._match_chat_recipients(match),
            {
                "id": secrets.token_hex(6),
                "user_id": mp.user_id,
                "username": mp.username,
                "captain_id": mp.captain_id,
                "text": "",
                "aid": {"id": request.id, "amount": amount, "reason": reason},
                "ts": int(time.time()),
            },
        )

    async def handle_aid_cancel(self, sess: ClientSession) -> None:
        match, mp = self._active_seat(sess)
        if not match or not mp:
            return
        self._close_aid(match, mp.user_id)
        await self.broadcast_match(match)

    async def handle_aid_fund(self, sess: ClientSession, msg: dict[str, Any]) -> None:
        match, mp = self._active_seat(sess)
        if not match or not mp:
            return
        request = next(
            (a for a in match.aid if a.id == msg.get("id") and a.status == "open"),
            None,
        )
        mode = msg.get("mode")
        if (
            not request
            or request.user_id == mp.user_id
            or mode not in ("pay", "lend")
            or (mode == "lend" and request.reason == "loan")
        ):
            await self.send_error(
                sess.ws, "That Gold request is no longer open.", code="AID_GONE"
            )
            return
        if mp.gold < request.amount:
            await self.send_error(
                sess.ws, "You do not have enough Gold.", code="AID_SHORT"
            )
            return
        receiver = match.players[request.user_id]
        self._transfer_gold(match, mp, receiver, request.amount, mode)
        request.status = "paid" if mode == "pay" else "lent"
        request.helper_name = mp.username
        if mode == "lend":
            match.loans.append(
                Loan(
                    id=secrets.token_hex(6),
                    lender_id=mp.user_id,
                    lender_name=mp.username,
                    borrower_id=receiver.user_id,
                    borrower_name=receiver.username,
                    amount=request.amount,
                )
            )
        await self.broadcast_match(match)

    async def handle_loan_repay(
        self, sess: ClientSession, msg: dict[str, Any]
    ) -> None:
        match, mp = self._active_seat(sess)
        if not match or not mp:
            return
        loan = next(
            (
                item
                for item in match.loans
                if item.id == msg.get("id")
                and item.status == "open"
                and item.borrower_id == mp.user_id
            ),
            None,
        )
        if not loan:
            await self.send_error(
                sess.ws, "That loan is already settled.", code="LOAN_GONE"
            )
            return
        if mp.gold < loan.amount:
            await self.send_error(
                sess.ws, "You do not have enough Gold.", code="AID_SHORT"
            )
            return
        self._transfer_gold(
            match, mp, match.players[loan.lender_id], loan.amount, "repay"
        )
        loan.status = "repaid"
        await self.broadcast_match(match)
