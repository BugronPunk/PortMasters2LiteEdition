from __future__ import annotations

from pathlib import Path
from typing import Any
from urllib.parse import unquote

from websockets.asyncio.server import ServerConnection
from websockets.datastructures import Headers
from websockets.http11 import Response

MIME_TYPES = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "application/javascript; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".svg": "image/svg+xml",
    ".woff2": "font/woff2",
    ".png": "image/png",
    ".ico": "image/x-icon",
}


class StaticAssetServer:
    def __init__(self, root: Path) -> None:
        self.root = root.resolve()
        self._cache: dict[Path, tuple[float, bytes]] = {}

    def _read_cached(self, path: Path) -> bytes | None:
        if not path.is_file():
            self._cache.pop(path, None)
            return None
        mtime = path.stat().st_mtime
        entry = self._cache.get(path)
        if entry and entry[0] == mtime:
            return entry[1]
        data = path.read_bytes()
        self._cache[path] = (mtime, data)
        return data

    def _resolve_asset(self, url_path: str) -> Path | None:
        if url_path in ("/", "/index.html", "/main.html"):
            return self.root / "index.html"
        rel = unquote(url_path.lstrip("/"))
        if not rel or "\x00" in rel:
            return None
        candidate = (self.root / rel).resolve()
        if not candidate.is_relative_to(self.root):
            return None
        return candidate

    def handle_request(
        self, _connection: ServerConnection, request: Any
    ) -> Response | None:
        raw_path = getattr(request, "path", "/") or "/"
        path = raw_path.split("?", 1)[0]
        if path == "/ws":
            return None
        if path == "/health":
            body = b'{"ok":true}'
            headers = Headers(
                [
                    ("Content-Type", "application/json"),
                    ("Content-Length", str(len(body))),
                ]
            )
            return Response(200, "OK", headers, body)

        target = self._resolve_asset(path)
        if target:
            data = self._read_cached(target)
            if data is not None:
                mime = MIME_TYPES.get(target.suffix.lower(), "application/octet-stream")
                headers = Headers(
                    [
                        ("Content-Type", mime),
                        ("Content-Length", str(len(data))),
                        ("Cache-Control", "no-store"),
                        ("X-Content-Type-Options", "nosniff"),
                    ]
                )
                return Response(200, "OK", headers, data)

        body = b"Not Found"
        headers = Headers(
            [
                ("Content-Type", "text/plain; charset=utf-8"),
                ("Content-Length", str(len(body))),
            ]
        )
        return Response(404, "Not Found", headers, body)
