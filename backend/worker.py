import hashlib
import json
import logging
import sys
from pathlib import Path
from types import ModuleType

from js import JSON, Array, Object, WebSocketPair
from pyodide.ffi import create_proxy, to_js
from workers import DurableObject, Response, WorkerEntrypoint, import_from_javascript

node_crypto = import_from_javascript("node:crypto")


def scrypt(password, *, salt, n, r, p, dklen):
    options = to_js({"N": n, "r": r, "p": p}, dict_converter=Object.fromEntries)
    derive = node_crypto.scryptSync.bind(
        None, to_js(password), to_js(salt), dklen, options
    )
    [key] = json.loads(JSON.stringify(Array.of(0).map(derive)))
    return bytes(key["data"])


hashlib.scrypt = scrypt
package = ModuleType("backend")
package.__path__ = [str(Path(__file__).parent)]
sys.modules["backend"] = package

from backend.config import MAX_MESSAGE_BYTES
from backend.database import Database
from backend.hub import PortMastersServer
from backend.models import ClientSession, Countdown

IDLE_SECONDS = 120
log = logging.getLogger("portmasters")


class Rows(list):
    def fetchone(self):
        return self[0] if self else None


class StorageConnection:
    def __init__(self, storage):
        self.sql = storage.sql

    def __enter__(self):
        return self

    def __exit__(self, *_error):
        return False

    def execute(self, query, params=()):
        return Rows(self.sql.exec(query, *params).toArray().to_py())

    def executescript(self, script):
        self.sql.exec(script)


def broadcast(sockets, text):
    for ws in sockets:
        try:
            ws.send(text)
        except Exception as error:
            log.warning("Message could not be sent: %s", error)


class PlayerSocket:
    def __init__(self, game, ws):
        self.game = game
        self.ws = ws
        self.sess = ClientSession(ws)
        self.idle_timer = Countdown(IDLE_SECONDS, self.close, 1001)
        self.listeners = {
            "message": create_proxy(self.on_message),
            "close": create_proxy(lambda _event: self.close(1000)),
            "error": create_proxy(lambda _event: self.close(1011)),
        }
        for event, listener in self.listeners.items():
            ws.addEventListener(event, listener)
        ws.accept()

    def on_message(self, event):
        self.idle_timer.cancel()
        self.idle_timer = Countdown(IDLE_SECONDS, self.close, 1001)
        if not isinstance(event.data, str) or len(event.data) > MAX_MESSAGE_BYTES:
            self.close(1009)
            return
        try:
            self.game.receive(self.sess, event.data)
        except Exception:
            log.exception("A message could not be handled")
            self.close(1011)

    def close(self, code):
        if not self.listeners:
            return
        self.idle_timer.cancel()
        for event, listener in self.listeners.items():
            self.ws.removeEventListener(event, listener)
        self.listeners = {}
        try:
            self.ws.close(code)
        except Exception as error:
            log.info("Connection was already closed: %s", error)
        self.game.disconnect(self.sess)


class GameServer(DurableObject):
    def __init__(self, ctx, env):
        super().__init__(ctx, env)
        db = Database(StorageConnection(ctx.storage))
        self.game = PortMastersServer(db, broadcast)

    async def fetch(self, _request):
        client, server = WebSocketPair.new().object_values()
        PlayerSocket(self.game, server)
        return Response(None, status=101, web_socket=client)


class Default(WorkerEntrypoint):
    async def fetch(self, request):
        path = request.url.split("?", 1)[0].split("/", 3)[-1]
        if path == "health":
            return Response.json({"ok": True})
        if path != "ws":
            return Response("Not Found", status=404)
        if (request.headers.get("Upgrade") or "").lower() != "websocket":
            return Response("Upgrade Required", status=426)
        return await self.env.GAME.getByName("harbor").fetch(request)
