from __future__ import annotations

import asyncio
import logging

from websockets.asyncio.server import serve

from backend import DB_PATH, HOST, PORT, Database, PortMastersServer
from backend.http_static import serve_http

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
)
logging.getLogger("websockets").setLevel(logging.WARNING)
log = logging.getLogger("portmasters")


async def main() -> None:
    db = Database(DB_PATH)
    try:
        async with serve(
            PortMastersServer(db).handle_connection,
            HOST,
            PORT,
            process_request=serve_http,
            max_size=262_144,
        ) as server:
            log.info("PortMasters 2 Lite Edition is ready at http://localhost:%s", PORT)
            log.info("SQLite database: %s", DB_PATH)
            await server.serve_forever()
    finally:
        db.close()


if __name__ == "__main__":
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        log.info("Server stopped.")
