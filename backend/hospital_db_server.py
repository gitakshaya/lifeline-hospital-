#!/usr/bin/env python3
"""
Hospital Manager — Backend Database Server (SQLite + REST API + Static Multi-Page Host)
--------------------------------------------------------------------------------------
- Runs out-of-the-box with Python 3 standard library (no pip install required!).
- Stores all 19 Hospital Manager modules in a persistent SQLite database (hospital_manager.db).
- Serves the 8 multi-page HTML files at http://localhost:8000 so multiple hospital PCs
  (Reception, Doctor, Pharmacy, Billing, OT) share the exact same live database over LAN.
- Optional PostgreSQL migration note: swap sqlite3 with psycopg2/SQLAlchemy using DATABASE_URL.
"""

import json
import os
import sqlite3
from datetime import datetime, timezone
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DB_PATH = os.environ.get("HOSPITAL_DB_PATH", os.path.join(os.path.dirname(os.path.abspath(__file__)), "hospital_manager.db"))
HOST = os.environ.get("HOSPITAL_HOST", "0.0.0.0")
PORT = int(os.environ.get("HOSPITAL_PORT", "8000"))


def get_conn():
    conn = sqlite3.connect(DB_PATH, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    conn = get_conn()
    cur = conn.cursor()
    cur.execute("""
        CREATE TABLE IF NOT EXISTS hospital_collections (
            storage_key TEXT PRIMARY KEY,
            payload_json TEXT NOT NULL,
            updated_at TEXT NOT NULL,
            updated_by TEXT DEFAULT 'system'
        )
    """)
    cur.execute("""
        CREATE TABLE IF NOT EXISTS sync_audit (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            storage_key TEXT NOT NULL,
            action TEXT NOT NULL,
            actor TEXT NOT NULL,
            created_at TEXT NOT NULL
        )
    """)
    conn.commit()
    conn.close()


class HospitalDBHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=BASE_DIR, **kwargs)

    def _send_json(self, status, data):
        body = json.dumps(data, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, Authorization")
        self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self):
        self._send_json(200, {"ok": True})

    def do_GET(self):
        parsed = urlparse(self.path)
        if parsed.path == "/api/health":
            conn = get_conn()
            count = conn.execute("SELECT COUNT(*) FROM hospital_collections").fetchone()[0]
            conn.close()
            self._send_json(200, {
                "status": "ok",
                "engine": "SQLite",
                "database": os.path.basename(DB_PATH),
                "collections_stored": count,
                "server_time": datetime.now(timezone.utc).isoformat()
            })
            return

        if parsed.path == "/api/sync/pull":
            conn = get_conn()
            rows = conn.execute("SELECT storage_key, payload_json, updated_at, updated_by FROM hospital_collections").fetchall()
            conn.close()
            collections = {}
            for r in rows:
                try:
                    collections[r["storage_key"]] = json.loads(r["payload_json"])
                except Exception:
                    collections[r["storage_key"]] = r["payload_json"]
            self._send_json(200, {
                "ok": True,
                "collections": collections,
                "count": len(collections),
                "pulled_at": datetime.now(timezone.utc).isoformat()
            })
            return

        if parsed.path == "/api/audit":
            conn = get_conn()
            rows = conn.execute("SELECT id, storage_key, action, actor, created_at FROM sync_audit ORDER BY id DESC LIMIT 100").fetchall()
            conn.close()
            self._send_json(200, {"ok": True, "audit": [dict(r) for r in rows]})
            return

        return super().do_GET()

    def do_POST(self):
        parsed = urlparse(self.path)
        length = int(self.headers.get("Content-Length", "0"))
        raw = self.rfile.read(length).decode("utf-8") if length > 0 else "{}"
        try:
            body = json.loads(raw)
        except Exception:
            self._send_json(400, {"ok": False, "error": "Invalid JSON body"})
            return

        now = datetime.now(timezone.utc).isoformat()

        if parsed.path == "/api/sync/push":
            collections = body.get("collections")
            actor = str(body.get("actor", "staff"))
            if not isinstance(collections, dict):
                self._send_json(400, {"ok": False, "error": "Expected 'collections' object"})
                return
            conn = get_conn()
            cur = conn.cursor()
            saved = 0
            for key, val in collections.items():
                if not str(key).startswith("hospital_manager_"):
                    continue
                payload_str = json.dumps(val, ensure_ascii=False)
                cur.execute(
                    """
                    INSERT INTO hospital_collections (storage_key, payload_json, updated_at, updated_by)
                    VALUES (?, ?, ?, ?)
                    ON CONFLICT(storage_key) DO UPDATE SET
                        payload_json = excluded.payload_json,
                        updated_at = excluded.updated_at,
                        updated_by = excluded.updated_by
                    """,
                    (key, payload_str, now, actor)
                )
                cur.execute(
                    "INSERT INTO sync_audit (storage_key, action, actor, created_at) VALUES (?, ?, ?, ?)",
                    (key, "PUSH", actor, now)
                )
                saved += 1
            conn.commit()
            conn.close()
            self._send_json(200, {"ok": True, "saved": saved, "synced_at": now})
            return

        self._send_json(404, {"ok": False, "error": "Unknown API endpoint"})


if __name__ == "__main__":
    init_db()
    server = ThreadingHTTPServer((HOST, PORT), HospitalDBHandler)
    print(f"Hospital Manager DB Server running at http://localhost:{PORT}")
    print(f"SQLite Database file: {DB_PATH}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down server...")
        server.server_close()
