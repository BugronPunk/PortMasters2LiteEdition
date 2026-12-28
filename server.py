from __future__ import annotations

import asyncio
import logging

from websockets.asyncio.server import serve

from backend import (
    DB_PATH,
    FRONTEND_DIR,
    HOST,
    PHASE_ORDER,
    PORT,
    Database,
    PortMastersServer,
)

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
)
log = logging.getLogger("portmasters")


async def main() -> None:
    db = Database(DB_PATH)
    srv = PortMastersServer(db, FRONTEND_DIR)
    log.info(
        "PortMasters server starting on http://%s:%s (ws://localhost:%s/ws)",
        HOST,
        PORT,
        PORT,
    )
    log.info("SQLite database: %s", DB_PATH)
    try:
        async with serve(
            srv.handle_connection,
            HOST,
            PORT,
            process_request=srv.process_request,
            ping_interval=20,
            ping_timeout=20,
            max_size=262_144,
        ):
            await asyncio.Future()
    finally:
        srv.shutdown()
        db.close()


if __name__ == "__main__":
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        log.info("Server stopped.")
