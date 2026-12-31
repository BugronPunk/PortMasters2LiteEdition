from __future__ import annotations

import secrets
from typing import Any

from .aid import clean_card
from .config import MAX_SWAP_CARDS, PORT_ORDERS
from .models import ClientSession, Match, MatchPlayer, OrderTrade


def clean_swap_cards(val: Any) -> list[dict[str, Any]]:
    if not isinstance(val, list) or not 1 <= len(val) <= MAX_SWAP_CARDS:
        return []
    cards = []
    for row in val:
        card = clean_card(row)
        slot = row.get("slot") if card else None
        if type(slot) is not int or not 0 <= slot < PORT_ORDERS:
            return []
        cards.append({**card, "slot": slot, "surge": row.get("surge") is True})
    return cards if len({card["slot"] for card in cards}) == len(cards) else []


class TradeMixin:
    def _trading_seat(
        self, sess: ClientSession
    ) -> tuple[Match, MatchPlayer] | tuple[None, None]:
        match, player = self._active_seat(sess)
        if match and match.phase == "orders" and not player.ready:
            return match, player
        self.send_error(sess, "TRADE_GONE")
        return None, None

    def _open_trade(self, match: Match, trade_id: Any) -> OrderTrade | None:
        return next(
            (x for x in match.trades if x.id == trade_id and x.status == "open"),
            None,
        )

    def _promised_slots(self, match: Match, user_id: int) -> set[int]:
        promised = []
        for trade in match.trades:
            if trade.status != "open":
                continue
            if trade.user_id == user_id:
                promised += trade.cards
            for answer in trade.answers:
                if answer["user_id"] == user_id:
                    promised += answer["cards"]
        return {card["slot"] for card in promised}

    def _swap_cards(
        self, match: Match, player: MatchPlayer, val: Any
    ) -> list[dict[str, Any]]:
        cards = clean_swap_cards(val)
        promised = self._promised_slots(match, player.user_id)
        return [] if any(card["slot"] in promised for card in cards) else cards

    def _withdraw(self, trade: OrderTrade, user_id: int) -> None:
        if trade.user_id == user_id:
            trade.status = "closed"
            trade.answers = []
        else:
            trade.answers = [x for x in trade.answers if x["user_id"] != user_id]

    def _drop_trades(self, match: Match, user_id: int) -> None:
        for trade in match.trades:
            if trade.status == "open":
                self._withdraw(trade, user_id)

    def handle_trade_offer(self, sess: ClientSession, msg: dict[str, Any]) -> None:
        match, player = self._trading_seat(sess)
        if not match:
            return
        cards = self._swap_cards(match, player, msg.get("cards"))
        has_open = any(
            x.user_id == player.user_id and x.status == "open" for x in match.trades
        )
        if not cards or has_open:
            self.send_error(sess, "TRADE_INVALID")
            return
        if not self._chat_allowed(sess):
            return
        trade = OrderTrade(
            secrets.token_hex(6), match.round, player.user_id, player.username, cards
        )
        match.trades = [x for x in match.trades if x.status != "closed"]
        match.trades.append(trade)
        self.broadcast_match(match)
        self._post_chat(player.user_id, trade={"id": trade.id, "cards": cards})

    def handle_trade_answer(self, sess: ClientSession, msg: dict[str, Any]) -> None:
        match, player = self._trading_seat(sess)
        if not match:
            return
        trade = self._open_trade(match, msg.get("id"))
        if not trade or trade.user_id == player.user_id:
            self.send_error(sess, "TRADE_GONE")
            return
        cards = self._swap_cards(match, player, msg.get("cards"))
        answered = any(x["user_id"] == player.user_id for x in trade.answers)
        if answered or len(cards) != len(trade.cards):
            self.send_error(sess, "TRADE_INVALID")
            return
        trade.answers.append(
            {"user_id": player.user_id, "username": player.username, "cards": cards}
        )
        self.broadcast_match(match)

    def handle_trade_accept(self, sess: ClientSession, msg: dict[str, Any]) -> None:
        match, player = self._trading_seat(sess)
        if not match:
            return
        trade = self._open_trade(match, msg.get("id"))
        answers = trade.answers if trade and trade.user_id == player.user_id else []
        partner = next((x for x in answers if x["user_id"] == msg.get("user_id")), None)
        if not partner:
            self.send_error(sess, "TRADE_GONE")
            return
        trade.status = "done"
        trade.partner = partner
        trade.answers = []
        self.broadcast_match(match)

    def handle_trade_cancel(self, sess: ClientSession, msg: dict[str, Any]) -> None:
        match, player = self._trading_seat(sess)
        if not match:
            return
        trade = self._open_trade(match, msg.get("id"))
        if not trade:
            self.send_error(sess, "TRADE_GONE")
            return
        self._withdraw(trade, player.user_id)
        self.broadcast_match(match)
