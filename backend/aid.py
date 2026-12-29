from __future__ import annotations

import secrets
from typing import Any

from .config import (
    AID_MAX_AMOUNT,
    AID_REASONS,
    ARTISAN_TYPES,
    CHAT_HISTORY,
    CRAFTED_GOODS,
    MAX_GOLD,
    PORTS,
    RAW_GOODS,
)
from .models import AidRequest, ClientSession, GoldTransfer, Loan, Match, MatchPlayer
from .security import safe_int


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
    def _settled_gold(
        self, match: Match, player: MatchPlayer, msg: dict[str, Any]
    ) -> int:
        latest = len(match.transfers)
        applied = safe_int(msg.get("aid_seq"), latest, 0, latest)
        gold = safe_int(msg.get("gold"), player.gold, -MAX_GOLD, MAX_GOLD)
        for transfer in match.transfers[applied:]:
            if transfer.from_id == player.user_id:
                gold -= transfer.amount
            elif transfer.to_id == player.user_id:
                gold += transfer.amount
        return max(0, min(MAX_GOLD, gold))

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
                seq=len(match.transfers) + 1,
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
        match.loans = [
            loan
            for loan in match.loans
            if user_id not in (loan.lender_id, loan.borrower_id)
        ]

    def _settle_loans(self, match: Match) -> list[dict[str, Any]]:
        defaulted: set[int] = set()
        while True:
            balance = {uid: p.gold for uid, p in match.players.items()}
            for loan in match.loans:
                balance[loan.borrower_id] -= loan.amount
                if loan.borrower_id not in defaulted:
                    balance[loan.lender_id] += loan.amount
            failed = {
                loan.borrower_id
                for loan in match.loans
                if balance[loan.borrower_id] < 0
            }
            if failed <= defaulted:
                break
            defaulted |= failed
        for uid, player in match.players.items():
            if uid in defaulted:
                player.status = "bankrupt"
                player.gold = 0
            else:
                player.gold = balance[uid]
        return [
            {
                "borrower_name": loan.borrower_name,
                "lender_name": loan.lender_name,
                "amount": loan.amount,
                "repaid": loan.borrower_id not in defaulted,
            }
            for loan in match.loans
        ]

    def handle_aid_request(self, sess: ClientSession, msg: dict[str, Any]) -> None:
        match, player = self._active_seat(sess)
        if not match or player.ready:
            return
        amount = safe_int(msg.get("amount"), 0, 0, AID_MAX_AMOUNT + 1)
        reason = msg.get("reason")
        if reason not in AID_REASONS or not 1 <= amount <= AID_MAX_AMOUNT:
            self.send_error(sess, "AID_INVALID")
            return
        if any(a.user_id == player.user_id and a.status == "open" for a in match.aid):
            self.send_error(sess, "AID_OPEN")
            return
        if not self._chat_allowed(sess):
            return
        request = AidRequest(
            secrets.token_hex(6), player.user_id, player.username, amount, reason
        )
        settled = [a for a in match.aid if a.status != "open"][-CHAT_HISTORY:]
        match.aid = [a for a in match.aid if a.status == "open" or a in settled]
        match.aid.append(request)
        self.broadcast_match(match)
        self._post_chat(
            player.user_id,
            aid={"id": request.id, "amount": amount, "reason": reason},
        )

    def handle_aid_cancel(self, sess: ClientSession, _msg: dict[str, Any]) -> None:
        match, player = self._active_seat(sess)
        if match:
            self._close_aid(match, player.user_id)
            self.broadcast_match(match)

    def handle_aid_fund(self, sess: ClientSession, msg: dict[str, Any]) -> None:
        match, player = self._active_seat(sess)
        if not match:
            return
        mode = msg.get("mode")
        request = next(
            (a for a in match.aid if a.id == msg.get("id") and a.status == "open"),
            None,
        )
        if (
            not request
            or request.user_id == player.user_id
            or mode not in ("pay", "lend")
            or (mode == "lend" and request.reason == "loan")
        ):
            self.send_error(sess, "AID_GONE")
            return
        if player.gold < request.amount:
            self.send_error(sess, "AID_SHORT")
            return
        receiver = match.players[request.user_id]
        self._transfer_gold(match, player, receiver, request.amount, mode)
        request.status = "paid" if mode == "pay" else "lent"
        request.helper_name = player.username
        if mode == "lend":
            match.loans.append(
                Loan(
                    secrets.token_hex(6),
                    player.user_id,
                    player.username,
                    receiver.user_id,
                    receiver.username,
                    request.amount,
                )
            )
        self.broadcast_match(match)

    def handle_loan_repay(self, sess: ClientSession, msg: dict[str, Any]) -> None:
        match, player = self._active_seat(sess)
        if not match:
            return
        loan = next(
            (
                item
                for item in match.loans
                if item.id == msg.get("id") and item.borrower_id == player.user_id
            ),
            None,
        )
        if not loan:
            self.send_error(sess, "LOAN_GONE")
            return
        if player.gold < loan.amount:
            self.send_error(sess, "AID_SHORT")
            return
        lender = match.players[loan.lender_id]
        self._transfer_gold(match, player, lender, loan.amount, "repay")
        match.loans.remove(loan)
        self.broadcast_match(match)
