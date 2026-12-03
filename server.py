#!/usr/bin/env python3
"""Local-first hydration and meal reminders for delivery workers."""

import json
import os
import sqlite3
from contextlib import contextmanager
from datetime import datetime, timedelta, timezone
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse


ROOT = Path(__file__).resolve().parent
STATIC = ROOT / "static"
DB_PATH = Path(os.environ.get("WELLNESS_DB_PATH", ROOT / "data" / "wellness.sqlite3"))
MEAL_INTERVALS = {180, 240, 300}


def now_utc():
    return datetime.now(timezone.utc).replace(microsecond=0)


@contextmanager
def connect_db():
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    db = sqlite3.connect(DB_PATH, timeout=10)
    db.row_factory = sqlite3.Row
    db.execute("PRAGMA busy_timeout = 10000")
    try:
        yield db
        db.commit()
    except Exception:
        db.rollback()
        raise
    finally:
        db.close()


def initialize_db():
    with connect_db() as db:
        db.executescript(
            """
            CREATE TABLE IF NOT EXISTS worker_state (
                id INTEGER PRIMARY KEY CHECK (id = 1),
                shift_started_at TEXT,
                order_count INTEGER NOT NULL DEFAULT 0,
                meal_interval_minutes INTEGER NOT NULL DEFAULT 240,
                meal_timer_started_at TEXT,
                next_meal_at TEXT,
                meal_reminded_at TEXT
            );
            INSERT OR IGNORE INTO worker_state (id) VALUES (1);
            CREATE TABLE IF NOT EXISTS reminders (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                kind TEXT NOT NULL,
                message TEXT NOT NULL,
                created_at TEXT NOT NULL,
                order_count INTEGER NOT NULL
            );
            """
        )
        columns = {row["name"] for row in db.execute("PRAGMA table_info(worker_state)")}
        if "meal_timer_started_at" not in columns:
            db.execute("ALTER TABLE worker_state ADD COLUMN meal_timer_started_at TEXT")
        db.execute(
            """UPDATE worker_state SET meal_timer_started_at = shift_started_at
               WHERE meal_timer_started_at IS NULL AND shift_started_at IS NOT NULL"""
        )


def reminder_dict(row):
    return {
        "id": row["id"],
        "kind": row["kind"],
        "message": row["message"],
        "created_at": row["created_at"],
        "order_count": row["order_count"],
    }


def add_reminder(db, kind, message, created_at, order_count):
    cursor = db.execute(
        "INSERT INTO reminders (kind, message, created_at, order_count) VALUES (?, ?, ?, ?)",
        (kind, message, created_at, order_count),
    )
    return reminder_dict(
        db.execute("SELECT * FROM reminders WHERE id = ?", (cursor.lastrowid,)).fetchone()
    )


def state_with_alerts(db):
    state = db.execute("SELECT * FROM worker_state WHERE id = 1").fetchone()
    now = now_utc()
    alerts = []
    meal_reminded = bool(state["meal_reminded_at"])
    if (
        state["shift_started_at"]
        and state["next_meal_at"]
        and not state["meal_reminded_at"]
        and now >= datetime.fromisoformat(state["next_meal_at"])
    ):
        alert = add_reminder(
            db,
            "meal",
            "You’ve been working for a while. Take a meal break when you can.",
            now.isoformat(),
            state["order_count"],
        )
        db.execute(
            "UPDATE worker_state SET meal_reminded_at = ? WHERE id = 1",
            (now.isoformat(),),
        )
        meal_reminded = True
        alerts.append(alert)

    latest = db.execute("SELECT * FROM reminders ORDER BY id DESC LIMIT 1").fetchone()
    started = datetime.fromisoformat(state["shift_started_at"]) if state["shift_started_at"] else None
    return {
        "active": started is not None,
        "shift_started_at": state["shift_started_at"],
        "shift_minutes": max(0, int((now - started).total_seconds() // 60)) if started else 0,
        "order_count": state["order_count"],
        "orders_until_water_reminder": 5 - (state["order_count"] % 5),
        "meal_interval_minutes": state["meal_interval_minutes"],
        "next_meal_at": state["next_meal_at"],
        "meal_reminded": meal_reminded,
        "latest_reminder": reminder_dict(latest) if latest else None,
        "alerts": alerts,
    }


class Handler(BaseHTTPRequestHandler):
    server_version = "WorkerWellness/1.0"

    def end_headers(self):
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "strict-origin-when-cross-origin")
        self.send_header(
            "Content-Security-Policy",
            "default-src 'self'; connect-src 'self' https://overpass-api.de; "
            "style-src 'self'; script-src 'self'; base-uri 'none'; frame-ancestors 'none'",
        )
        super().end_headers()

    def send_json(self, status, value):
        body = json.dumps(value, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def read_json(self):
        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            raise ValueError("Invalid request length.") from None
        if length > 8192:
            raise ValueError("Request is too large.")
        try:
            value = json.loads(self.rfile.read(length) or b"{}")
        except (json.JSONDecodeError, UnicodeDecodeError):
            raise ValueError("Request body must be valid JSON.") from None
        if not isinstance(value, dict):
            raise ValueError("Request body must be a JSON object.")
        return value

    def do_GET(self):
        path = urlparse(self.path).path
        if path == "/api/state":
            with connect_db() as db:
                db.execute("BEGIN IMMEDIATE")
                self.send_json(200, state_with_alerts(db))
            return

        files = {
            "/": ("index.html", "text/html; charset=utf-8"),
            "/styles.css": ("styles.css", "text/css; charset=utf-8"),
            "/app.js": ("app.js", "text/javascript; charset=utf-8"),
        }
        if path not in files:
            self.send_json(404, {"error": "Not found."})
            return
        filename, content_type = files[path]
        body = (STATIC / filename).read_bytes()
        self.send_response(200)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_POST(self):
        path = urlparse(self.path).path
        try:
            payload = self.read_json()
            with connect_db() as db:
                db.execute("BEGIN IMMEDIATE")
                state = db.execute("SELECT * FROM worker_state WHERE id = 1").fetchone()
                now = now_utc()
                stamp = now.isoformat()

                if path == "/api/shift/start":
                    if state["shift_started_at"]:
                        self.send_json(409, {"error": "A shift is already active."})
                        return
                    db.execute(
                        """UPDATE worker_state SET shift_started_at = ?, order_count = 0,
                           meal_timer_started_at = ?, next_meal_at = ?, meal_reminded_at = NULL
                           WHERE id = 1""",
                        (
                            stamp,
                            stamp,
                            (now + timedelta(minutes=state["meal_interval_minutes"])).isoformat(),
                        ),
                    )
                elif path == "/api/shift/stop":
                    if not state["shift_started_at"]:
                        self.send_json(409, {"error": "There is no active shift."})
                        return
                    db.execute(
                        """UPDATE worker_state SET shift_started_at = NULL,
                           meal_timer_started_at = NULL, next_meal_at = NULL,
                           meal_reminded_at = NULL WHERE id = 1"""
                    )
                elif path == "/api/order":
                    if not state["shift_started_at"]:
                        self.send_json(409, {"error": "Start your shift before logging an order."})
                        return
                    count = state["order_count"] + 1
                    db.execute("UPDATE worker_state SET order_count = ? WHERE id = 1", (count,))
                    alert = None
                    if count % 5 == 0:
                        alert = add_reminder(
                            db,
                            "water",
                            f"That’s {count} orders. Take a moment to drink some water.",
                            stamp,
                            count,
                        )
                    result = state_with_alerts(db)
                    if alert:
                        result["alerts"].append(alert)
                    self.send_json(200, result)
                    return
                elif path == "/api/meal-break":
                    if not state["shift_started_at"]:
                        self.send_json(409, {"error": "Start your shift before recording a break."})
                        return
                    interval = state["meal_interval_minutes"]
                    db.execute(
                        """UPDATE worker_state SET meal_timer_started_at = ?, next_meal_at = ?,
                           meal_reminded_at = NULL WHERE id = 1""",
                        (stamp, (now + timedelta(minutes=interval)).isoformat()),
                    )
                elif path == "/api/settings":
                    interval = payload.get("meal_interval_minutes")
                    if not isinstance(interval, int) or interval not in MEAL_INTERVALS:
                        self.send_json(400, {"error": "Choose a meal reminder interval of 3, 4, or 5 hours."})
                        return
                    db.execute(
                        "UPDATE worker_state SET meal_interval_minutes = ? WHERE id = 1",
                        (interval,),
                    )
                    if state["shift_started_at"] and state["meal_timer_started_at"]:
                        next_meal = datetime.fromisoformat(state["meal_timer_started_at"]) + timedelta(
                            minutes=interval
                        )
                        db.execute(
                            "UPDATE worker_state SET next_meal_at = ? WHERE id = 1",
                            (next_meal.isoformat(),),
                        )
                else:
                    self.send_json(404, {"error": "Not found."})
                    return

                self.send_json(200, state_with_alerts(db))
        except ValueError as error:
            self.send_json(400, {"error": str(error)})
        except sqlite3.Error:
            self.send_json(500, {"error": "The local data store is unavailable."})

    def log_message(self, format_string, *args):
        pass


def main():
    initialize_db()
    server = ThreadingHTTPServer(("127.0.0.1", int(os.environ.get("PORT", "8000"))), Handler)
    print(f"Worker Wellness is ready at http://127.0.0.1:{server.server_port}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nStopping Worker Wellness.")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
