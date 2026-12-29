from __future__ import annotations

from http import HTTPStatus
from urllib.parse import unquote

from websockets.asyncio.server import ServerConnection
from websockets.datastructures import Headers
from websockets.http11 import Request, Response

from .config import FRONTEND_DIR

MIME_TYPES = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".svg": "image/svg+xml",
}
INDEX_PATHS = ("/", "/main.html")


def reply(status: HTTPStatus, mime: str, body: bytes) -> Response:
    headers = Headers(
        {
            "Content-Type": mime,
            "Content-Length": str(len(body)),
            "Cache-Control": "no-store",
            "X-Content-Type-Options": "nosniff",
        }
    )
    return Response(status, status.phrase, headers, body)


def serve_http(_connection: ServerConnection, request: Request) -> Response | None:
    path = request.path.split("?", 1)[0]
    if path == "/ws":
        return None
    if path == "/health":
        return reply(HTTPStatus.OK, "application/json", b'{"ok":true}')
    asset = FRONTEND_DIR / (
        "index.html" if path in INDEX_PATHS else unquote(path).lstrip("/")
    )
    mime = MIME_TYPES.get(asset.suffix)
    if (
        not mime
        or "\x00" in str(asset)
        or not asset.resolve().is_relative_to(FRONTEND_DIR)
        or not asset.is_file()
    ):
        return reply(HTTPStatus.NOT_FOUND, "text/plain; charset=utf-8", b"Not Found")
    return reply(HTTPStatus.OK, mime, asset.read_bytes())
