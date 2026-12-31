from __future__ import annotations

import asyncio
import logging
import signal

from websockets.asyncio.server import ServerConnection, broadcast, serve
from websockets.exceptions import ConnectionClosed

from backend import (
    DB_PATH,
    HOST,
    MAX_MESSAGE_BYTES,
    PORT,
    Database,
    PortMastersServer,
    open_sqlite,
)
from backend.http_static import serve_http
from backend.models import ClientSession

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
)
logging.getLogger("websockets").setLevel(logging.WARNING)
log = logging.getLogger("portmasters")


async def play(game: PortMastersServer, ws: ServerConnection) -> None:
    sess = ClientSession(ws)
    try:
        async for raw in ws:
            game.receive(sess, raw)
    except ConnectionClosed:
        pass
    finally:
        game.disconnect(sess)


async def main() -> None:
    conn = open_sqlite(DB_PATH)
    game = PortMastersServer(Database(conn), broadcast)
    try:
        async with serve(
            lambda ws: play(game, ws),
            HOST,
            PORT,
            process_request=serve_http,
            max_size=MAX_MESSAGE_BYTES,
            ping_interval=10,
            ping_timeout=15,
        ) as server:
            log.info("PortMasters 2 Lite Edition is ready at http://localhost:%s", PORT)
            log.info("SQLite database: %s", DB_PATH)
            await server.serve_forever()
    finally:
        conn.close()


if __name__ == "__main__":
    signal.signal(signal.SIGINT, signal.default_int_handler)
    signal.signal(signal.SIGTERM, lambda *_: signal.raise_signal(signal.SIGINT))
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        log.info("Server stopped.")
